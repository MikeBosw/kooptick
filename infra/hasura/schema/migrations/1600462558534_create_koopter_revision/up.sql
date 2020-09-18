CREATE TABLE koopter_revision ( revision SERIAL NOT NULL) INHERITS (koopter);

CREATE OR REPLACE FUNCTION koopter_upsert() RETURNS TRIGGER AS $koopter_upsert$
    BEGIN
        INSERT INTO koopter_revision SELECT NEW.*;
        RETURN NEW;
    END;
$koopter_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER table_update
AFTER INSERT OR UPDATE ON koopter
FOR EACH ROW EXECUTE PROCEDURE koopter_upsert();
