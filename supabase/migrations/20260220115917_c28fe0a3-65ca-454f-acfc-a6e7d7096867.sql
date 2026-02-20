ALTER TABLE analytics_events ADD COLUMN IF NOT EXISTS session_id text;
ALTER TABLE analytics_events ADD COLUMN IF NOT EXISTS duration_seconds integer;
CREATE INDEX IF NOT EXISTS idx_analytics_session ON analytics_events(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON analytics_events(created_at);