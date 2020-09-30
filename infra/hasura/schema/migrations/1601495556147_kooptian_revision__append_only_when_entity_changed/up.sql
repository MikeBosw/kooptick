CREATE OR REPLACE FUNCTION insert_kooptian_revision() RETURNS TRIGGER AS $kooptian_upsert$
    BEGIN
        IF (OLD IS NULL) OR (NEW IS DISTINCT FROM OLD) THEN
            INSERT INTO kooptian_revision SELECT nextval(pg_get_serial_sequence('kooptian_revision', 'revision')), now(), NEW.*;
        END IF;
        RETURN NEW;
    END;
$kooptian_upsert$ LANGUAGE plpgsql;
