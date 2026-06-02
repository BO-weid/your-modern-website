CREATE OR REPLACE VIEW public.contacts_prepa AS
SELECT
  id, first_name, last_name, email, phone, company, source, status, notes, tags,
  created_at, updated_at, civilite, date_naissance, ville, code_postal,
  lycee_origine, classe, profil, specialites, discipline_artistique, lv1, lv2,
  programs_interested, first_interaction_at, utm_source, utm_medium, utm_campaign,
  utm_content, meta_campaign_id, fbclid, assigned_to, meta_campaign_name,
  meta_adset_id, meta_adset_name, meta_ad_id, meta_ad_name, meta_form_id,
  meta_lead_id, meta_placement, unsubscribed, unsubscribed_at, artiste_ou_sportif,
  nature_lead, original_created_at, backfill_executed_at, is_priority,
  priority_dismissed_at,
  candidature_reminder_sent_at,
  candidature_reminder_type
FROM public.contacts
WHERE NOT (id IN (
  SELECT crm_talents.contact_id FROM crm_talents WHERE crm_talents.contact_id IS NOT NULL
));