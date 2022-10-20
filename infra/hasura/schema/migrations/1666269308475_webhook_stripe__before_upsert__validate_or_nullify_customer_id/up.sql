CREATE OR REPLACE FUNCTION webhook_stripe__before_upsert__validate_or_nullify_customer_id() RETURNS TRIGGER AS
$validate_or_nullify_customer_id$
BEGIN
    IF NOT EXISTS(
            SELECT webhook_stripe_customer.stripe_customer_id 
            FROM webhook_stripe_customer 
            WHERE stripe_customer_id = NEW.stripe_customer_id
        ) THEN
        SELECT NULL into NEW.stripe_customer_id;
    END IF;
    RETURN NEW;
END;
$validate_or_nullify_customer_id$ LANGUAGE plpgsql;
