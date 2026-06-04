CREATE OR REPLACE FUNCTION public.bump_talent_last_activity_for_contact(p_contact_id uuid, p_activity_at timestamptz)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF p_contact_id IS NULL OR p_activity_at IS NULL THEN
    RETURN;
  END IF;

  UPDATE public.crm_talents
  SET last_activity_at = GREATEST(COALESCE(last_activity_at, p_activity_at), p_activity_at),
      updated_at = now()
  WHERE contact_id = p_contact_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.bump_talent_last_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE public.crm_talents
  SET last_activity_at = GREATEST(COALESCE(last_activity_at, NEW.occurred_at), NEW.occurred_at),
      updated_at = now()
  WHERE id = NEW.talent_id;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.bump_talent_last_activity_from_contact_log()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  PERFORM public.bump_talent_last_activity_for_contact(NEW.contact_id, COALESCE(NEW.created_at, now()));
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.bump_talent_last_activity_from_interaction()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  PERFORM public.bump_talent_last_activity_for_contact(NEW.contact_id, COALESCE(NEW.submitted_at, NEW.created_at, now()));
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.bump_talent_last_activity_from_brochure_follow_up()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  PERFORM public.bump_talent_last_activity_for_contact(NEW.contact_id, COALESCE(NEW.updated_at, NEW.created_at, now()));
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.bump_talent_last_activity_from_candidature()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  PERFORM public.bump_talent_last_activity_for_contact(NEW.contact_id, COALESCE(NEW.submitted_at, NEW.updated_at, NEW.created_at, now()));
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_bump_talent_last_activity ON public.talent_activity_logs;
CREATE TRIGGER trg_bump_talent_last_activity
AFTER INSERT ON public.talent_activity_logs
FOR EACH ROW
EXECUTE FUNCTION public.bump_talent_last_activity();

DROP TRIGGER IF EXISTS trg_bump_talent_last_activity_from_contact_logs ON public.contact_activity_logs;
CREATE TRIGGER trg_bump_talent_last_activity_from_contact_logs
AFTER INSERT ON public.contact_activity_logs
FOR EACH ROW
EXECUTE FUNCTION public.bump_talent_last_activity_from_contact_log();

DROP TRIGGER IF EXISTS trg_bump_talent_last_activity_from_interactions ON public.interactions;
CREATE TRIGGER trg_bump_talent_last_activity_from_interactions
AFTER INSERT OR UPDATE OF submitted_at, created_at, contact_id ON public.interactions
FOR EACH ROW
EXECUTE FUNCTION public.bump_talent_last_activity_from_interaction();

DROP TRIGGER IF EXISTS trg_bump_talent_last_activity_from_brochure_follow_ups ON public.brochure_follow_ups;
CREATE TRIGGER trg_bump_talent_last_activity_from_brochure_follow_ups
AFTER INSERT OR UPDATE OF updated_at, created_at, contact_id, call_status, qualification, first_call_status, second_call_status, call_notes, manual_to_follow ON public.brochure_follow_ups
FOR EACH ROW
EXECUTE FUNCTION public.bump_talent_last_activity_from_brochure_follow_up();

DROP TRIGGER IF EXISTS trg_bump_talent_last_activity_from_candidatures ON public.candidatures;
CREATE TRIGGER trg_bump_talent_last_activity_from_candidatures
AFTER INSERT OR UPDATE OF submitted_at, updated_at, created_at, contact_id, status ON public.candidatures
FOR EACH ROW
EXECUTE FUNCTION public.bump_talent_last_activity_from_candidature();