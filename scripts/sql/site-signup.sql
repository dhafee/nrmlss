CREATE TABLE IF NOT EXISTS site_signup (
  id text PRIMARY KEY,
  email text NOT NULL,
  kind text NOT NULL,
  product text NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS site_signup_unique ON site_signup (email, kind, product);
