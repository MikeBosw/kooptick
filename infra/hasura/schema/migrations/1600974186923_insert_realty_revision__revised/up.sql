CREATE OR REPLACE FUNCTION insert_realty_revision() RETURNS TRIGGER AS $realty_upsert$
    BEGIN
        INSERT INTO realty_revision SELECT NEW.*;
        RETURN NEW;
    END;
$realty_upsert$ LANGUAGE plpgsql;
