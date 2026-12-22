CREATE TABLE skill_synonyms (
    skill_id bigint NOT NULL REFERENCES skills (id) ON DELETE CASCADE,
    name varchar(150) NOT NULL CHECK (btrim(name) <> ''),
    PRIMARY KEY (skill_id, name)
);
