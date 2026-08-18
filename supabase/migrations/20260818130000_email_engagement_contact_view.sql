-- ─────────────────────────────────────────────────────────────────────────────
-- Vue d'agrégation de l'engagement email PAR CONTACT (perf CRM).
--
-- Avant : le CRM téléchargeait TOUT l'historique email_events (2 requêtes,
-- ~3 000 lignes chacune) pour n'en tirer que « dernier mail ouvert / dernier
-- clic / a ouvert un mail brochure » par contact. Cette vue fait le GROUP BY
-- côté base : le navigateur reçoit une seule petite ligne par contact.
--
-- security_invoker = on → les politiques RLS d'email_events s'appliquent comme
-- pour les requêtes directes actuelles (aucun élargissement d'accès).
-- Réversible : DROP VIEW public.email_engagement_contact;
-- ─────────────────────────────────────────────────────────────────────────────

create or replace view public.email_engagement_contact
with (security_invoker = on) as
select
  contact_id,
  max(coalesce(last_opened_at, opened_at))   as last_opened_at,
  max(coalesce(last_clicked_at, clicked_at)) as last_clicked_at,
  bool_or(email_type = 'brochure' and opened_at is not null) as brochure_opened,
  coalesce(sum(open_count), 0)::int  as total_opens,
  coalesce(sum(click_count), 0)::int as total_clicks
from public.email_events
where contact_id is not null
group by contact_id;

grant select on public.email_engagement_contact to authenticated;
grant select on public.email_engagement_contact to service_role;
