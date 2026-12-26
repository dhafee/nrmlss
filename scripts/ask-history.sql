CREATE TABLE IF NOT EXISTS nrml_conversation (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  turns jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS nrml_conversation_user_idx ON nrml_conversation(user_id, updated_at);
