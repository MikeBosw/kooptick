CREATE OR REPLACE FUNCTION event__before_insert() RETURNS TRIGGER AS
$function$
DECLARE
    event_count int;
BEGIN
    -- whenever the Kooptian's event count reaches a certain threshold, prune their event history.
    -- helps block one DDOS avenue. the attacker could still cause a lot of thrashing, but memory is capped.
    SELECT COUNT(*) FROM event WHERE service = 'fe' OR kooptian_id IS NOT NULL INTO event_count;
    IF event_count >= 2200 THEN
        DELETE FROM event WHERE id NOT IN (
            SELECT id FROM event
            WHERE service = 'fe' OR kooptian_id IS NOT NULL
            ORDER BY when_persisted DESC
            LIMIT 2000
        );
    END IF;
    RETURN NEW;
END;
$function$ LANGUAGE plpgsql;
