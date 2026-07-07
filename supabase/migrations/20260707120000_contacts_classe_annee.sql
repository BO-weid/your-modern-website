-- ─────────────────────────────────────────────────────────────────────────────
-- Ancre l'année scolaire de déclaration du niveau (contacts.classe).
--
-- Problème : « Première » tout seul ne dit pas si la personne est Première
-- AUJOURD'HUI — il faut savoir QUAND ça a été déclaré. Les formulaires disent
-- « niveau en 2025/2026 » : cette migration stocke cette ancre pour que le
-- front puisse calculer le niveau à l'instant T (promotion à chaque rentrée :
-- Seconde → Première → Terminale → Post-Bac).
--
-- classe_annee = année de septembre de l'année scolaire (2025 = « 2025/2026 »).
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.contacts add column if not exists classe_annee integer;

comment on column public.contacts.classe_annee is
  'Année scolaire (année de septembre, ex. 2025 = 2025/2026) à laquelle la classe déclarée s''applique. Estampillée automatiquement par trigger à chaque changement de classe.';

-- Backfill : les classes déjà en base ont été déclarées durant l''année
-- scolaire 2025/2026 (le champ n''était quasi jamais rempli avant le chantier
-- « niveau obligatoire » de juillet 2026).
update public.contacts
set classe_annee = 2025
where classe is not null and classe_annee is null;

-- Trigger : à chaque écriture de classe (tous canaux : send-brochure, badge
-- CRM, webhook Tally, admin…), estampille l''année scolaire courante — sauf si
-- l''appelant a explicitement fourni classe_annee.
create or replace function public.stamp_classe_annee()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  sy integer := case when extract(month from now()) >= 9
                     then extract(year from now())::int
                     else extract(year from now())::int - 1 end;
begin
  if tg_op = 'INSERT' then
    if new.classe is not null and new.classe_annee is null then
      new.classe_annee := sy;
    end if;
  else
    if new.classe is distinct from old.classe
       and new.classe_annee is not distinct from old.classe_annee then
      new.classe_annee := case when new.classe is null then null else sy end;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists stamp_classe_annee on public.contacts;
create trigger stamp_classe_annee
  before insert or update on public.contacts
  for each row execute function public.stamp_classe_annee();

-- Expose la colonne dans la vue contacts_prepa. NB : colonne ajoutée EN FIN de
-- liste (CREATE OR REPLACE VIEW n''autorise pas d''insertion au milieu).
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
  candidature_reminder_type,
  classe_annee
FROM public.contacts
WHERE NOT (id IN (
  SELECT crm_talents.contact_id FROM crm_talents WHERE crm_talents.contact_id IS NOT NULL
));
