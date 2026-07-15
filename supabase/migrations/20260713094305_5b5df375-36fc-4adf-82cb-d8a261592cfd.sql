ALTER TABLE public.chatbot_conversations ADD COLUMN IF NOT EXISTS theme text;
ALTER TABLE public.chatbot_conversations ADD COLUMN IF NOT EXISTS lead_captured boolean NOT NULL DEFAULT false;
ALTER TABLE public.chatbot_conversations ADD COLUMN IF NOT EXISTS lead_captured_at timestamptz;