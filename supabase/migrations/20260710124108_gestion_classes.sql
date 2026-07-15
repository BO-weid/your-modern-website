-- Gestion des classes : remplissage par classe, connecté aux inscriptions finales
create table public.classes (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  annee_scolaire text not null default '2026-2027',
  capacite integer not null default 25,
  ordre integer not null default 0,
  programme text,
  niveau text,
  option text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger update_classes_updated_at
  before update on public.classes
  for each row execute function public.update_updated_at_column();

create table public.classe_eleves (
  id uuid primary key default gen_random_uuid(),
  classe_id uuid not null references public.classes(id) on delete cascade,
  inscription_id uuid references public.inscriptions_finales(id) on delete cascade,
  source text not null default 'inscription',
  prenom text,
  nom text,
  email text,
  telephone text,
  lv1 text,
  lv2 text,
  option_maths text,
  commentaire text,
  created_at timestamptz not null default now(),
  constraint classe_eleves_inscription_unique unique (inscription_id)
);

create index classe_eleves_classe_id_idx on public.classe_eleves (classe_id);

alter table public.classes enable row level security;
alter table public.classe_eleves enable row level security;

create policy "Admins manage classes" on public.classes
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage classe_eleves" on public.classe_eleves
  for all using (public.is_admin()) with check (public.is_admin());

-- Classes par défaut pour la rentrée 2026 (modifiables dans l'admin)
insert into public.classes (nom, annee_scolaire, capacite, ordre, programme, niveau, option) values
  ('ECG 1A ESH', '2026-2027', 25, 1, 'ECG', '1A', 'ESH'),
  ('ECG 1A HGG', '2026-2027', 25, 2, 'ECG', '1A', 'HGG'),
  ('ECG 2A ESH', '2026-2027', 25, 3, 'ECG', '2A', 'ESH'),
  ('ECG 2A HGG', '2026-2027', 25, 4, 'ECG', '2A', 'HGG'),
  ('MPSI', '2026-2027', 25, 5, 'MPSI', '1A', null),
  ('PCSI', '2026-2027', 25, 6, 'PCSI', '1A', null),
  ('School Talents 1A', '2026-2027', 30, 7, 'school-talents', '1A', null),
  ('School Talents 2A', '2026-2027', 30, 8, 'school-talents', '2A', null),
  ('School Talents 3A', '2026-2027', 30, 9, 'school-talents', '3A', null);
