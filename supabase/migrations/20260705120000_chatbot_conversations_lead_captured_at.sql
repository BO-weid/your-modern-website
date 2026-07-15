-- Horodatage exact du moment où le visiteur a rempli le formulaire.
-- Renseigné par l'Edge Function weid-lead à la soumission (par session_id).
-- Null tant que le formulaire n'a pas été rempli.

alter table public.chatbot_conversations
  add column if not exists lead_captured_at timestamptz;
