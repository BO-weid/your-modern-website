alter table public.ascension_dossiers drop constraint if exists ascension_dossiers_stage_check;

update public.ascension_dossiers set stage = 'reflexion' where stage in ('plan_travail','rdv_parents');

alter table public.ascension_dossiers add constraint ascension_dossiers_stage_check
  check (stage in ('brochure','lead_marketing','rdv','reflexion','gagne','vivier','perdu'));

alter table public.ascension_dossiers
  add column if not exists reflexion_at    timestamptz,
  add column if not exists perte_motif     text,
  add column if not exists relance_produit text,
  add column if not exists relance_at      timestamptz;

update public.ascension_dossiers set reflexion_at = coalesce(plan_travail_at, rdv_parents_at)
 where reflexion_at is null and coalesce(plan_travail_at, rdv_parents_at) is not null;

create index if not exists ascension_dossiers_relance_idx
  on public.ascension_dossiers (relance_at) where stage = 'vivier';

alter table public.ascension_notes drop constraint if exists ascension_notes_stage_check;

update public.ascension_notes set stage = 'reflexion' where stage in ('plan_travail','rdv_parents');

alter table public.ascension_notes add constraint ascension_notes_stage_check
  check (stage in ('brochure','lead_marketing','rdv','reflexion','gagne','vivier','perdu'));