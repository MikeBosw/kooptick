CREATE OR REPLACE FUNCTION update_import_update_ts_before_update() RETURNS TRIGGER AS $import_request_update$
BEGIN
    NEW.most_recent_update_ts = now();
    RETURN NEW;
END;
$import_request_update$ LANGUAGE plpgsql;

CREATE TRIGGER import_request_update_trigger
    BEFORE UPDATE ON import_request
    FOR EACH ROW EXECUTE PROCEDURE update_import_update_ts_before_update();
