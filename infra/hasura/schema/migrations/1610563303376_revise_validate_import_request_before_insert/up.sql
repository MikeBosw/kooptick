CREATE OR REPLACE FUNCTION validate_import_request_before_insert() RETURNS TRIGGER AS
$import_request_insert$
BEGIN
    IF NEW.vendor IS NOT NULL AND NEW.vendor <> 'hostfully' THEN
        RAISE EXCEPTION 'only hostfully is a supported vendor';
    END IF;
    NEW.vendor = 'hostfully';
    IF EXISTS(
            SELECT id
            FROM import_request r
                     LEFT OUTER JOIN vendor_import_state s ON (
                r.vendor = s.vendor AND r.vendor_key = s.vendor_key
                )
            WHERE r.kooptian_id = NEW.kooptian_id
              AND (
                (r.ever_succeeded OR NOT s.most_recent_terminated)
                )
        ) THEN
        RAISE EXCEPTION 'import already succeeded or underway for Kooptian[id=%]', NEW.kooptian_id;
    END IF;
    IF NOT EXISTS(
            SELECT vendor, vendor_key
            FROM vendor_import_state s
            WHERE vendor = NEW.vendor
              AND vendor_key = NEW.vendor_key
        ) THEN
        INSERT INTO vendor_import_state (vendor, vendor_key)
        VALUES (NEW.vendor, NEW.vendor_key);
    END IF;
    RETURN NEW;
END;
$import_request_insert$ LANGUAGE plpgsql;
