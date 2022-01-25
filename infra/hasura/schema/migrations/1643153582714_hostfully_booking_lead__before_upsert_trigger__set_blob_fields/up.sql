CREATE OR REPLACE FUNCTION set_hostfully_booking_lead_blob_fields()
RETURNS TRIGGER AS $hostfully_booking_lead_upsert$
BEGIN
    SELECT NEW.blob -> 'firstName' #>> '{}' INTO NEW.guest_first_name;
    SELECT NEW.blob -> 'lastName' #>> '{}' INTO NEW.guest_last_name;
    SELECT NEW.blob -> 'status' #>> '{}' INTO NEW.status;
    RETURN NEW;
END;
$hostfully_booking_lead_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER hostfully_booking_lead_trigger
    BEFORE INSERT OR UPDATE ON hostfully_booking_lead
    FOR EACH ROW EXECUTE PROCEDURE set_hostfully_booking_lead_blob_fields();

CREATE TRIGGER hostfully_booking_lead_revision_trigger
    BEFORE INSERT OR UPDATE ON hostfully_booking_lead_revision
                         FOR EACH ROW EXECUTE PROCEDURE set_hostfully_booking_lead_blob_fields();
