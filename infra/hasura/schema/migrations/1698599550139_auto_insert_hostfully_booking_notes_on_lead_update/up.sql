CREATE OR REPLACE FUNCTION set_hostfully_booking_lead_blob_fields()
RETURNS TRIGGER AS $hostfully_booking_lead_upsert$
BEGIN
    SELECT NEW.blob -> 'firstName' #>> '{}' INTO NEW.guest_first_name;
    SELECT NEW.blob -> 'lastName' #>> '{}' INTO NEW.guest_last_name;
    SELECT NEW.blob -> 'status' #>> '{}' INTO NEW.status;
    SELECT NEW.blob -> 'email' #>> '{}' INTO NEW.guest_email;
    SELECT NEW.blob -> 'notes' #>> '{}' INTO NEW.notes;
    RETURN NEW;
END;
$hostfully_booking_lead_upsert$ LANGUAGE plpgsql;
