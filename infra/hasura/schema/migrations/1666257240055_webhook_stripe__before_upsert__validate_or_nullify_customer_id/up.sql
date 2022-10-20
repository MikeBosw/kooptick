CREATE OR REPLACE FUNCTION webhook_stripe__before_upsert__validate_or_nullify_customer_id() RETURNS TRIGGER AS
$validate_or_nullify_customer_id$
BEGIN
    IF NOT EXISTS(
            SELECT id FROM kooptian WHERE stripe_customer_id = NEW.stripe_customer_id
        ) THEN
        SELECT NULL into NEW.stripe_customer_id;
    END IF;
    RETURN NEW;
END;
$validate_or_nullify_customer_id$ LANGUAGE plpgsql;

CREATE TRIGGER webhook_stripe__before_upsert__trigger
    BEFORE INSERT
    ON webhook_stripe
    FOR EACH ROW
EXECUTE PROCEDURE webhook_stripe__before_upsert__validate_or_nullify_customer_id();
