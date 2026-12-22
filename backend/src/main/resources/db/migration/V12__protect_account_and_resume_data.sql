ALTER TABLE professional_profiles
    DROP CONSTRAINT professional_profiles_user_id_fkey,
    ADD FOREIGN KEY (user_id) REFERENCES user_accounts (id) ON DELETE CASCADE;

ALTER TABLE professional_experiences
    DROP CONSTRAINT professional_experiences_profile_id_fkey,
    ADD FOREIGN KEY (profile_id) REFERENCES professional_profiles (id) ON DELETE CASCADE;

ALTER TABLE user_skills
    DROP CONSTRAINT user_skills_user_id_fkey,
    ADD FOREIGN KEY (user_id) REFERENCES user_accounts (id) ON DELETE CASCADE;

ALTER TABLE development_plans
    DROP CONSTRAINT development_plans_user_id_fkey,
    ADD FOREIGN KEY (user_id) REFERENCES user_accounts (id) ON DELETE CASCADE;

ALTER TABLE goals
    DROP CONSTRAINT goals_user_id_fkey,
    ADD FOREIGN KEY (user_id) REFERENCES user_accounts (id) ON DELETE CASCADE;

CREATE TABLE revoked_access_tokens (
    token_digest char(64) PRIMARY KEY,
    user_id bigint NOT NULL REFERENCES user_accounts (id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL
);
CREATE INDEX revoked_access_tokens_expiration_idx ON revoked_access_tokens (expires_at);
CREATE INDEX revoked_access_tokens_user_idx ON revoked_access_tokens (user_id);

CREATE TABLE resume_upload_limits (
    user_id bigint PRIMARY KEY REFERENCES user_accounts (id) ON DELETE CASCADE,
    window_end timestamptz NOT NULL,
    attempt_count integer NOT NULL CHECK (attempt_count > 0)
);
