CREATE TABLE IF NOT EXISTS video_share (
  id text PRIMARY KEY,
  task_id text NOT NULL UNIQUE,
  user_id text NOT NULL,
  template_id text NOT NULL DEFAULT '',
  template_name text NOT NULL DEFAULT '',
  template_slug text NOT NULL DEFAULT '',
  aspect_ratio text NOT NULL DEFAULT '',
  enabled integer NOT NULL DEFAULT 1,
  created_at integer NOT NULL,
  updated_at integer NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_video_share_user ON video_share(user_id);
CREATE INDEX IF NOT EXISTS idx_video_share_template ON video_share(template_id);

CREATE TABLE IF NOT EXISTS share_event (
  id text PRIMARY KEY,
  share_id text NOT NULL,
  event text NOT NULL,
  channel text NOT NULL DEFAULT 'direct',
  visitor_id text NOT NULL DEFAULT '',
  user_id text NOT NULL DEFAULT '',
  template_id text NOT NULL DEFAULT '',
  page text NOT NULL DEFAULT '',
  device text NOT NULL DEFAULT '',
  in_app integer NOT NULL DEFAULT 0,
  referrer text NOT NULL DEFAULT '',
  credits integer NOT NULL DEFAULT 0,
  amount integer NOT NULL DEFAULT 0,
  created_at integer NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_share_event_created ON share_event(created_at);
CREATE INDEX IF NOT EXISTS idx_share_event_share ON share_event(share_id, event);
CREATE INDEX IF NOT EXISTS idx_share_event_visitor ON share_event(visitor_id, event);
