CREATE OR REPLACE FUNCTION kooptian_event__before_insert() RETURNS TRIGGER AS
$function$
DECLARE
    event_count int;
BEGIN
    -- whenever the Kooptian's event count reaches a certain threshold, prune their event history.
    -- helps block one DDOS avenue. the attacker could still cause a lot of thrashing, but memory 
    -- is capped.
    SELECT COUNT(*) FROM kooptian_event INTO event_count;
    IF NEW.kooptian_id IS NOT NULL THEN
        SELECT COUNT(*) FROM kooptian_event WHERE kooptian_id = NEW.kooptian_id INTO event_count;
        IF event_count >= 2200 THEN
            DELETE FROM kooptian_event WHERE kooptian_id = NEW.kooptian_id AND id NOT IN (
                SELECT id FROM kooptian_event
                WHERE kooptian_id = NEW.kooptian_id
                ORDER BY when_persisted DESC
                LIMIT 2000
            );
        END IF;
    END IF;
    RETURN NEW;
END;
$function$ LANGUAGE plpgsql;
