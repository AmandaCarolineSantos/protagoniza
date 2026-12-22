ALTER TABLE courses
    ADD COLUMN certificate_type varchar(20) NOT NULL DEFAULT 'NAO_INFORMADO'
    CONSTRAINT courses_certificate_type_check
        CHECK (certificate_type IN ('GRATUITO', 'PAGO', 'NAO_OFERECE', 'NAO_INFORMADO'));

ALTER TABLE guidance_option_weights
    ADD CONSTRAINT guidance_option_weights_points_range
        CHECK (points BETWEEN 0 AND 3);
