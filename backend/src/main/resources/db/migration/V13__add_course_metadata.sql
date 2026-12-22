ALTER TABLE courses
    ADD COLUMN language varchar(20) CHECK (language IS NULL OR btrim(language) <> ''),
    ADD COLUMN last_verified_at date;
