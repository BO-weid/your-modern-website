-- Pipe CRM Ascension : un tunnel dédié À L'INTÉRIEUR du CRM prépa.
-- Deux tables, à côté de contacts / candidatures / interactions (pas un CRM séparé) :
--   * ascension_dossiers : un dossier par lead dans le pipe (étape + dates + issue),
--     qui pointe vers le contact et, s'il existe, vers sa candidature prépa (pour
--     reprendre ses éléments sans les dupliquer). UNIQUE(contact_id) = un seul pipe.
--   * ascension_notes : le journal de suivi (CR d'appel, CR d'entretien, points
--     d'étape) — une ligne par note, rattachée au dossier et éventuellement à une étape.
-- Accès réservé aux admins (is_admin()), lecture ET écriture depuis l'espace admin.

-- =====================================================================
-- 1. Dossiers Ascension (le kanban)
-- =====================================================================
create table if not exists public.ascension_dossiers (
  id              uuid primary key default gen_random_uuid(),
  contact_id      uuid not null references public.contacts(id) on delete cascade,
  candidature_id  uuid references public.candidatures(id) on delete set null,

  -- Étape courante dans le pipe (les colonnes du kanban).
  stage           text not null default 'brochure'
                    check (stage in ('brochure','rdv','plan_travail','rdv_parents','gagne','perdu')),

  -- Comment le lead est entré dans le pipe.
  source_entry    text check (source_entry in ('brochure','rappel','manuel','lemcal')),

  -- Carré / cube (dénormalisé pour l'affichage kanban ; la source reste le contact).
  profil          text check (profil in ('carre','cube')),

  -- Dates clés des étapes.
  rdv_date          timestamptz,
  plan_travail_at   timestamptz,
  rdv_parents_at    timestamptz,
  outcome_at        timestamptz,          -- date de bascule gagné / perdu
  outcome_reason    text,                 -- ex. « préféré une autre école »

  entered_at      timestamptz not null default now(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  unique (contact_id)
);

create index if not exists ascension_dossiers_stage_idx
  on public.ascension_dossiers (stage);
create index if not exists ascension_dossiers_contact_idx
  on public.ascension_dossiers (contact_id);

alter table public.ascension_dossiers enable row level security;

drop policy if exists "ascension_dossiers_admin_all" on public.ascension_dossiers;
create policy "ascension_dossiers_admin_all"
  on public.ascension_dossiers
  for all
  using (is_admin())
  with check (is_admin());

drop trigger if exists set_ascension_dossiers_updated_at on public.ascension_dossiers;
create trigger set_ascension_dossiers_updated_at
  before update on public.ascension_dossiers
  for each row execute function public.update_updated_at_column();

-- =====================================================================
-- 2. Journal de suivi (les notes / CR)
-- =====================================================================
create table if not exists public.ascension_notes (
  id           uuid primary key default gen_random_uuid(),
  dossier_id   uuid not null references public.ascension_dossiers(id) on delete cascade,
  author       text,                                  -- qui a écrit la note
  body         text not null,                         -- le compte-rendu
  stage        text check (stage in ('brochure','rdv','plan_travail','rdv_parents','gagne','perdu')),
  created_at   timestamptz not null default now()
);

create index if not exists ascension_notes_dossier_idx
  on public.ascension_notes (dossier_id, created_at desc);

alter table public.ascension_notes enable row level security;

drop policy if exists "ascension_notes_admin_all" on public.ascension_notes;
create policy "ascension_notes_admin_all"
  on public.ascension_notes
  for all
  using (is_admin())
  with check (is_admin());
