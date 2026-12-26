CREATE TABLE auth_sessions (
    id uuid PRIMARY KEY,
    user_id bigint NOT NULL REFERENCES user_accounts (id) ON DELETE CASCADE,
    family_id uuid NOT NULL,
    refresh_token_hash char(64) NOT NULL UNIQUE,
    issued_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at timestamptz NOT NULL,
    last_refreshed_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    revoked_at timestamptz,
    replaced_by uuid REFERENCES auth_sessions (id) ON DELETE SET NULL,
    CHECK (expires_at > issued_at)
);

CREATE INDEX auth_sessions_user_idx ON auth_sessions (user_id);
CREATE INDEX auth_sessions_family_idx ON auth_sessions (family_id);
CREATE INDEX auth_sessions_expiration_idx ON auth_sessions (expires_at);
