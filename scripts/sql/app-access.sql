CREATE TABLE IF NOT EXISTS app_access (
  user_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  email text NOT NULL,
  name text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  requested_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz
);
