-- Create table for storing Gmail OAuth tokens per admin user
CREATE TABLE public.gmail_oauth_tokens (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  access_token TEXT NOT NULL,
  refresh_token TEXT NOT NULL,
  token_expiry TIMESTAMP WITH TIME ZONE NOT NULL,
  history_id TEXT,
  watch_expiration TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id),
  UNIQUE(email)
);

-- Index for quick lookup by email (used by push webhook)
CREATE INDEX idx_gmail_tokens_email ON gmail_oauth_tokens(email);

-- Enable RLS
ALTER TABLE gmail_oauth_tokens ENABLE ROW LEVEL SECURITY;

-- Admins can view their own gmail connection
CREATE POLICY "Users can view own gmail token" ON gmail_oauth_tokens
  FOR SELECT USING (auth.uid() = user_id);

-- Admins can insert their own token
CREATE POLICY "Users can insert own gmail token" ON gmail_oauth_tokens
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Admins can update their own token
CREATE POLICY "Users can update own gmail token" ON gmail_oauth_tokens
  FOR UPDATE USING (auth.uid() = user_id);

-- Admins can delete their own token
CREATE POLICY "Users can delete own gmail token" ON gmail_oauth_tokens
  FOR DELETE USING (auth.uid() = user_id);

-- Add columns to inbox_emails for Gmail integration
ALTER TABLE inbox_emails 
ADD COLUMN IF NOT EXISTS recipient_email TEXT,
ADD COLUMN IF NOT EXISTS gmail_message_id TEXT;

-- Create unique index on gmail_message_id to prevent duplicates (only for non-null values)
CREATE UNIQUE INDEX IF NOT EXISTS idx_inbox_gmail_message_id ON inbox_emails(gmail_message_id) WHERE gmail_message_id IS NOT NULL;

-- Add trigger to update updated_at on gmail_oauth_tokens
CREATE TRIGGER update_gmail_oauth_tokens_updated_at
BEFORE UPDATE ON gmail_oauth_tokens
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();