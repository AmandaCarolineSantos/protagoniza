-- Migration V22: Controle persistente de cota diaria (global e por conta) da API Jooble em UTC.
-- Sem dados pessoais, curriculos ou termos de pesquisa. Preserva integralmente V1-V21.

CREATE TABLE jooble_daily_usage (
    usage_date date PRIMARY KEY,
    request_count integer NOT NULL DEFAULT 0 CHECK (request_count >= 0)
);

CREATE TABLE jooble_user_daily_usage (
    usage_date date NOT NULL,
    user_id bigint NOT NULL REFERENCES user_accounts (id) ON DELETE CASCADE,
    request_count integer NOT NULL DEFAULT 0 CHECK (request_count >= 0),
    PRIMARY KEY (usage_date, user_id)
);

CREATE INDEX jooble_user_daily_usage_user_idx ON jooble_user_daily_usage (user_id);
