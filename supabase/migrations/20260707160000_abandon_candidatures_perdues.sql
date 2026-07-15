-- ─────────────────────────────────────────────────────────────────────────────
-- Cohérence Priorité Parcoursup ↔ espace Candidatures.
--
-- Quand un contact est marqué « Parti ailleurs » (brochure_follow_ups.
-- call_status = 'lost') dans l'onglet Priorité, ses candidatures PARTIELLES
-- (non soumises ou encore 'en_cours') doivent passer en 'abandonne' — sinon
-- elles restent affichées « partielles » dans l'espace Candidatures alors
-- qu'on sait au téléphone que la personne est partie ailleurs.
--
-- 1) Trigger continu : chaque passage à 'lost' abandonne les partielles.
-- 2) Backfill one-shot : rattrape tous les contacts déjà 'lost'.
-- On ne touche JAMAIS aux candidatures avancées/abouties (inscrit, accepte,
-- refuse) ni aux complètes avec un statut de suivi (entretien…).
-- ─────────────────────────────────────────────────────────────────────────────

create or replace function public.abandon_candidatures_on_lost()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if new.call_status = 'lost'
     and new.contact_id is not null
     and (tg_op = 'INSERT' or new.call_status is distinct from old.call_status) then
    update public.candidatures
    set status = 'abandonne'
    where contact_id = new.contact_id
      and (submitted_at is null or status = 'en_cours')
      and status is distinct from 'abandonne'
      and status not in ('inscrit', 'accepte', 'refuse');
  end if;
  return new;
end;
$$;

drop trigger if exists abandon_candidatures_on_lost on public.brochure_follow_ups;
create trigger abandon_candidatures_on_lost
  after insert or update on public.brochure_follow_ups
  for each row execute function public.abandon_candidatures_on_lost();

-- Backfill one-shot : contacts dont le DERNIER follow-up est 'lost'
-- (statut effectif affiché dans l'onglet Priorité) → candidatures partielles
-- abandonnées.
with latest_fu as (
  select distinct on (contact_id) contact_id, call_status
  from public.brochure_follow_ups
  where contact_id is not null
  order by contact_id, updated_at desc nulls last
)
update public.candidatures c
set status = 'abandonne'
from latest_fu f
where f.contact_id = c.contact_id
  and f.call_status = 'lost'
  and (c.submitted_at is null or c.status = 'en_cours')
  and c.status is distinct from 'abandonne'
  and c.status not in ('inscrit', 'accepte', 'refuse');
