CREATE OR REPLACE FUNCTION kooptian__before_upsert() RETURNS TRIGGER AS
$function$
BEGIN
    -- whenever the Kooptian's event count reaches a certain threshold, prune their event history.
    -- helps block one DDOS avenue. the attacker could still cause a lot of thrashing, but memory
    -- is capped.
    IF OLD.test AND NOT NEW.test THEN
        RAISE EXCEPTION 'cannot go from test to non-test; must delete Kooptian and re-create';
    END IF;
    IF OLD.test__username_of_kooptian_whose_vendor_data_to_clone IS NOT NULL
        AND NEW.test__username_of_kooptian_whose_vendor_data_to_clone IS NULL THEN
        RAISE EXCEPTION 'cannot stop cloning vendor data; must delete Kooptian and re-create';
    END IF;
    IF OLD.test__username_of_kooptian_whose_vendor_data_to_clone IS NOT NULL
        AND NEW.test__username_of_kooptian_whose_vendor_data_to_clone IS NOT NULL
        AND OLD.test__username_of_kooptian_whose_vendor_data_to_clone <>
            NEW.test__username_of_kooptian_whose_vendor_data_to_clone THEN
        RAISE EXCEPTION 'cannot change whose data is cloned; must delete Kooptian and re-create';
    END IF;
    RETURN NEW;
END;
$function$ LANGUAGE plpgsql;

CREATE TRIGGER kooptian__before_upsert__trigger
    BEFORE INSERT OR UPDATE
    ON kooptian
    FOR EACH ROW
EXECUTE PROCEDURE kooptian__before_upsert();
