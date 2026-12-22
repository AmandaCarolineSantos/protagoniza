ALTER TABLE courses ADD COLUMN enrollment_deadline date;

-- URLs oficiais das 28 ofertas IFRS 2026B cadastradas na V9.
DO $$
DECLARE
    atualizados integer;
BEGIN
    UPDATE courses SET enrollment_deadline = DATE '2026-12-31'
    WHERE institution = 'IFRS' AND access_url IN (
        'https://moodle.ifrs.edu.br/course/info.php?id=10541',
        'https://moodle.ifrs.edu.br/course/info.php?id=10434',
        'https://moodle.ifrs.edu.br/course/info.php?id=10489',
        'https://moodle.ifrs.edu.br/course/info.php?id=10494',
        'https://moodle.ifrs.edu.br/course/info.php?id=10414',
        'https://moodle.ifrs.edu.br/course/info.php?id=10420',
        'https://moodle.ifrs.edu.br/course/info.php?id=10499',
        'https://moodle.ifrs.edu.br/course/info.php?id=10589',
        'https://moodle.ifrs.edu.br/course/info.php?id=10417',
        'https://moodle.ifrs.edu.br/course/info.php?id=10418',
        'https://moodle.ifrs.edu.br/course/info.php?id=10451',
        'https://moodle.ifrs.edu.br/course/info.php?id=10423',
        'https://moodle.ifrs.edu.br/course/info.php?id=10564',
        'https://moodle.ifrs.edu.br/course/info.php?id=10534',
        'https://moodle.ifrs.edu.br/course/info.php?id=10627&lang=pt_br',
        'https://moodle.ifrs.edu.br/course/info.php?id=10560&lang=pt_br',
        'https://moodle.ifrs.edu.br/course/info.php?id=10425&lang=fr',
        'https://moodle.ifrs.edu.br/course/info.php?id=10426&lang=it',
        'https://moodle.ifrs.edu.br/course/info.php?id=10574',
        'https://moodle.ifrs.edu.br/course/info.php?id=10630',
        'https://moodle.ifrs.edu.br/course/info.php?id=10388',
        'https://moodle.ifrs.edu.br/course/info.php?id=10622&lang=en',
        'https://moodle.ifrs.edu.br/course/info.php?id=10419',
        'https://moodle.ifrs.edu.br/course/info.php?id=10402',
        'https://moodle.ifrs.edu.br/course/info.php?id=10610',
        'https://moodle.ifrs.edu.br/course/info.php?id=10476',
        'https://moodle.ifrs.edu.br/course/info.php?id=10550',
        'https://moodle.ifrs.edu.br/course/info.php?id=10629'
    );
    GET DIAGNOSTICS atualizados = ROW_COUNT;
    IF atualizados <> 28 THEN
        RAISE EXCEPTION 'Esperadas 28 ofertas IFRS 2026B, encontradas %', atualizados;
    END IF;
END;
$$;
