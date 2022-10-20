CREATE OR REPLACE FUNCTION public.kooptian__after_upsert()
    RETURNS trigger
    LANGUAGE plpgsql
AS
$function$
BEGIN
    IF NEW.stripe_customer_id IS NOT NULL THEN
        INSERT INTO webhook_stripe_customer (stripe_customer_id) VALUES (NEW.stripe_customer_id) ON CONFLICT DO NOTHING;
    END IF;
    RETURN NEW;
END;
$function$;

CREATE TRIGGER kooptian__after_upsert
    AFTER INSERT OR UPDATE
    ON kooptian
    FOR EACH ROW
EXECUTE PROCEDURE kooptian__after_upsert();
