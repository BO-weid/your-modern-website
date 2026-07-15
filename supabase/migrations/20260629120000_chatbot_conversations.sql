-- Conversations du chatbot WeiD : un enregistrement par échange (question + réponse).
-- Alimentée par l'Edge Function weid-chat (écriture via service_role, qui ignore la RLS).
-- Lecture réservée aux admins (is_admin()), pour affichage dans l'espace admin.

create table if not exists public.chatbot_conversations (
  id            uuid primary key default gen_random_uuid(),
  session_id    text,                              -- regroupe les échanges d'un même visiteur
  question      text not null,
  answer        text not null,                     -- réponse complète (tags [ACTIONS]/[LEAD_CAPTURE] inclus)
  lead_proposed boolean not null default false,    -- un formulaire lead a-t-il été déclenché ?
  lead_type     text,                              -- 'email' | 'portes_ouvertes' | null
  created_at    timestamptz not null default now()
);

create index if not exists chatbot_conversations_created_at_idx
  on public.chatbot_conversations (created_at desc);

create index if not exists chatbot_conversations_session_idx
  on public.chatbot_conversations (session_id);

alter table public.chatbot_conversations enable row level security;

-- Les admins peuvent lire l'historique.
drop policy if exists "chatbot_conversations_admin_select" on public.chatbot_conversations;
create policy "chatbot_conversations_admin_select"
  on public.chatbot_conversations
  for select
  using (is_admin());

-- Les admins peuvent supprimer (purge d'anciens échanges).
drop policy if exists "chatbot_conversations_admin_delete" on public.chatbot_conversations;
create policy "chatbot_conversations_admin_delete"
  on public.chatbot_conversations
  for delete
  using (is_admin());

-- Pas de policy insert/update : seule la fonction Edge (service_role) écrit, en contournant la RLS.
