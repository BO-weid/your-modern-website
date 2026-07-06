ALTER TABLE public.chatbot_conversations
  ADD COLUMN IF NOT EXISTS lead_captured boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS lead_captured_at timestamptz;