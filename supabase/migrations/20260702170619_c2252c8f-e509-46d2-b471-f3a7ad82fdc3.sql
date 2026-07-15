create table if not exists public.ascension_dossiers (
  id              uuid primary key default gen_random_uuid(),
  contact_id      uuid not null references public.contacts(id) on delete cascade,
  candidature_id  uuid references public.candidatures(id) on delete set null,
  stage           text not null default 'brochure'
                    check (stage in ('brochure','rdv','plan_travail','rdv_parents','gagne','perdu')),
  source_entry    text check (source_entry in ('brochure','rappel','manuel','lemcal')),
  profil          text check (profil in ('carre','cube')),
  rdv_date          timestamptz,
  plan_travail_at   timestamptz,
  rdv_parents_at    timestamptz,
  outcome_at        timestamptz,
  outcome_reason    text,
  entered_at      timestamptz not null default now(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (contact_id)
);

grant select, insert, update, delete on public.ascension_dossiers to authenticated;
grant all on public.ascension_dossiers to service_role;

create index if not exists ascension_dossiers_stage_idx on public.ascension_dossiers (stage);
create index if not exists ascension_dossiers_contact_idx on public.ascension_dossiers (contact_id);

alter table public.ascension_dossiers enable row level security;

drop policy if exists "ascension_dossiers_admin_all" on public.ascension_dossiers;
create policy "ascension_dossiers_admin_all" on public.ascension_dossiers
  for all using (is_admin()) with check (is_admin());

drop trigger if exists set_ascension_dossiers_updated_at on public.ascension_dossiers;
create trigger set_ascension_dossiers_updated_at before update on public.ascension_dossiers
  for each row execute function public.update_updated_at_column();

create table if not exists public.ascension_notes (
  id           uuid primary key default gen_random_uuid(),
  dossier_id   uuid not null references public.ascension_dossiers(id) on delete cascade,
  author       text,
  body         text not null,
  stage        text check (stage in ('brochure','rdv','plan_travail','rdv_parents','gagne','perdu')),
  created_at   timestamptz not null default now()
);

grant select, insert, update, delete on public.ascension_notes to authenticated;
grant all on public.ascension_notes to service_role;

create index if not exists ascension_notes_dossier_idx on public.ascension_notes (dossier_id, created_at desc);

alter table public.ascension_notes enable row level security;

drop policy if exists "ascension_notes_admin_all" on public.ascension_notes;
create policy "ascension_notes_admin_all" on public.ascension_notes
  for all using (is_admin()) with check (is_admin());