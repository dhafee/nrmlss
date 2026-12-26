CREATE TABLE IF NOT EXISTS contact_inquiry (
  id text PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL,
  organization text,
  topic text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS contact_inquiry_email_idx ON contact_inquiry(email, created_at);
