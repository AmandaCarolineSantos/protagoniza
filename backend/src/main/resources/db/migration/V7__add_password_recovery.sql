ALTER TABLE user_accounts ADD COLUMN password_version integer NOT NULL DEFAULT 0;

CREATE TABLE password_resets (
    user_id bigint PRIMARY KEY REFERENCES user_accounts (id) ON DELETE CASCADE,
    token_hash varchar(64) NOT NULL UNIQUE,
    issued_at timestamptz NOT NULL,
    expires_at timestamptz NOT NULL
);
