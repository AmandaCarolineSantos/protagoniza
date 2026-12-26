ALTER TABLE guidance_options
    ADD CONSTRAINT guidance_options_id_question_uk UNIQUE (id, question_id);

CREATE TABLE guidance_progress (
    user_id bigint PRIMARY KEY REFERENCES user_accounts (id) ON DELETE CASCADE,
    status varchar(20) NOT NULL CHECK (status IN ('IN_PROGRESS', 'COMPLETED')),
    current_step integer NOT NULL DEFAULT 0 CHECK (current_step >= 0),
    pending_recalculation boolean NOT NULL DEFAULT false,
    completed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (status = 'COMPLETED' OR completed_at IS NULL)
);

CREATE TABLE guidance_answers (
    user_id bigint NOT NULL REFERENCES guidance_progress (user_id) ON DELETE CASCADE,
    question_id bigint NOT NULL REFERENCES guidance_questions (id),
    option_id bigint NOT NULL,
    answer_seq bigint NOT NULL DEFAULT 0 CHECK (answer_seq >= 0),
    answered_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, question_id),
    FOREIGN KEY (option_id, question_id) REFERENCES guidance_options (id, question_id)
);

CREATE INDEX guidance_answers_option_idx ON guidance_answers (option_id);

CREATE TABLE guidance_results (
    user_id bigint NOT NULL REFERENCES guidance_progress (user_id) ON DELETE CASCADE,
    career_area_id bigint NOT NULL REFERENCES career_areas (id),
    raw_points integer NOT NULL CHECK (raw_points >= 0),
    normalized_index integer NOT NULL CHECK (normalized_index BETWEEN 0 AND 100),
    rank_position integer NOT NULL CHECK (rank_position >= 1),
    calculated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, career_area_id),
    UNIQUE (user_id, rank_position)
);

CREATE INDEX guidance_results_area_idx ON guidance_results (career_area_id);
