CREATE OR REPLACE FUNCTION insert_import_state_blob_revision() RETURNS TRIGGER AS
$import_state_update$
BEGIN
    IF NEW.terminated = TRUE AND OLD.blob <> NEW.blob THEN
        INSERT INTO import_state_blob_revision
        SELECT nextval(pg_get_serial_sequence('import_state_blob_revision', 'revision')),
               now(),
               NEW.vendor_key,
               NEW.blob,
               NEW.vendor;
    END IF;
    RETURN NEW;
END;
$import_state_update$ LANGUAGE plpgsql;
