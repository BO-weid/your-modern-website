-- Marque les conversations dont le visiteur a effectivement rempli le formulaire
-- (≠ lead_proposed, qui indique seulement que le formulaire a été proposé).
-- Mis à jour par l'Edge Function weid-lead, par session_id, à la soumission.

alter table public.chatbot_conversations
  add column if not exists lead_captured boolean not null default false;
