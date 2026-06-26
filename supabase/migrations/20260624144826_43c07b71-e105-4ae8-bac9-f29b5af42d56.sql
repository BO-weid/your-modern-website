
-- Exclude outbound emails from contact_activity_logs bump
CREATE OR REPLACE FUNCTION public.bump_talent_last_activity_from_contact_log()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.action_type IN ('campaign_sent', 'email_envoye', 'email_sent', 'manual_email_sent') THEN
    RETURN NEW;
  END IF;
  PERFORM public.bump_talent_last_activity_for_contact(NEW.contact_id, COALESCE(NEW.created_at, now()));
  RETURN NEW;
END;
$function$;

-- Exclude outbound emails from interactions bump
CREATE OR REPLACE FUNCTION public.bump_talent_last_activity_from_interaction()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.interaction_type IN ('email_envoye', 'email_sent', 'email_sortant', 'campaign_sent') THEN
    RETURN NEW;
  END IF;
  PERFORM public.bump_talent_last_activity_for_contact(NEW.contact_id, COALESCE(NEW.submitted_at, NEW.created_at, now()));
  RETURN NEW;
END;
$function$;

-- Recompute last_activity_at from inbound + internal-non-email sources only
WITH agg AS (
  SELECT t.id AS talent_id, MAX(occ) AS max_occ FROM (
    SELECT t.id, i.submitted_at AS occ
      FROM crm_talents t
      JOIN interactions i ON i.contact_id = t.contact_id
     WHERE i.interaction_type NOT IN ('email_envoye','email_sent','email_sortant','campaign_sent')
    UNION ALL
    SELECT t.id, i.created_at
      FROM crm_talents t
      JOIN interactions i ON i.contact_id = t.contact_id
     WHERE i.interaction_type NOT IN ('email_envoye','email_sent','email_sortant','campaign_sent')
    UNION ALL
    SELECT t.id, cal.created_at
      FROM crm_talents t
      JOIN contact_activity_logs cal ON cal.contact_id = t.contact_id
     WHERE cal.action_type NOT IN ('campaign_sent','email_envoye','email_sent','manual_email_sent')
    UNION ALL
    SELECT t.id, tal.occurred_at
      FROM crm_talents t
      JOIN talent_activity_logs tal ON tal.talent_id = t.id
    UNION ALL
    SELECT t.id, bfu.updated_at
      FROM crm_talents t
      JOIN brochure_follow_ups bfu ON bfu.contact_id = t.contact_id
    UNION ALL
    SELECT t.id, c.submitted_at
      FROM crm_talents t
      JOIN candidatures c ON c.contact_id = t.contact_id
  ) s
  JOIN crm_talents t ON t.id = s.id
  WHERE occ IS NOT NULL
  GROUP BY t.id
)
UPDATE crm_talents ct
   SET last_activity_at = agg.max_occ,
       updated_at = now()
  FROM agg
 WHERE ct.id = agg.talent_id
   AND (ct.last_activity_at IS DISTINCT FROM agg.max_occ);
