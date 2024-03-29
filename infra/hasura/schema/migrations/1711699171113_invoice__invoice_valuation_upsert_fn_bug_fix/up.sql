CREATE OR REPLACE FUNCTION public.upsert_invoice_with_auto_valuation_revision()
  RETURNS trigger
  LANGUAGE plpgsql
AS
$function$
DECLARE
  id_of_kooptian uuid;
BEGIN
  /* RAISE WARNING 'incoming invoice valuation id: %', NEW.invoice_valuation_id; */
  /* RAISE WARNING 'incoming invoice valuation revision: %', NEW.invoice_valuation_revision; */
  IF (NEW.invoice_valuation_id IS NOT NULL) THEN
    IF (NEW.invoice_valuation_revision IS NULL OR (
      NOT (OLD IS NULL) AND
      NEW.invoice_valuation_id <> OLD.invoice_valuation_id AND
      NEW.invoice_valuation_revision = OLD.invoice_valuation_revision
      )) THEN
      SELECT MAX(revision)
      FROM invoice_valuation_revision
      WHERE id = NEW.invoice_valuation_id
      INTO NEW.invoice_valuation_revision;
      /* RAISE WARNING 'modified invoice valuation revision: %', NEW.invoice_valuation_revision; */
    END IF;
  END IF;
  -- RAISE WARNING 'incoming default_booking_valuation_id: %', NEW.default_booking_valuation_id;
  -- RAISE WARNING 'incoming default_booking_valuation_revision: %', NEW.default_booking_valuation_revision;
  IF (NEW.default_booking_valuation_id IS NULL) THEN
    IF (OLD IS NOT NULL) THEN
      -- RAISE WARNING 'existing default_booking_valuation_id: %', OLD.default_booking_valuation_id;
      -- RAISE WARNING 'existing default_booking_valuation_revision: %', OLD.default_booking_valuation_revision;
      NEW.default_booking_valuation_id = OLD.default_booking_valuation_id;
    ELSE
      SELECT client.kooptian_id
      FROM client
      WHERE client.id = NEW.client_id
      INTO id_of_kooptian;

      SELECT id
      FROM booking_valuation
      WHERE is_default = true
        AND kooptian_id = id_of_kooptian
      INTO NEW.default_booking_valuation_id;
    END IF;
  END IF;
  IF (NEW.default_booking_valuation_revision IS NULL) THEN
    IF (OLD IS NOT NULL) THEN
      NEW.default_booking_valuation_revision = OLD.default_booking_valuation_revision;
    ELSE
      SELECT max(revision)
      FROM booking_valuation_revision
      WHERE id = NEW.default_booking_valuation_id
      INTO NEW.default_booking_valuation_revision;
    END IF;
  END IF;
  IF (NEW.client_revision IS NULL) THEN
    SELECT max(revision)
    FROM client_revision
    WHERE id = NEW.client_id
    INTO NEW.client_revision;
  END IF;

  IF NEW.realty_id IS NOT NULL THEN
    IF (NEW.client_id NOT IN (SELECT(client_id) FROM realty_revision WHERE id = NEW.realty_id)) THEN
      RAISE EXCEPTION 'Client of realty % does not match invoice client %', NEW.realty_id, NEW.client_id;
    END IF;
  END IF;

  RETURN NEW;
END;
$function$
;
