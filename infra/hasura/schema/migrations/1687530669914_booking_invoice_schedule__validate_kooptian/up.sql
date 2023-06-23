CREATE OR REPLACE FUNCTION booking_invoice_schedule__validate_kooptian() RETURNS TRIGGER AS $booking_invoice_schedule$
BEGIN
  IF NOT EXISTS (
      SELECT b.id FROM booking b
        INNER JOIN realty r ON r.id = b.realty_id
        WHERE r.kooptian_id = NEW.kooptian_id
        AND b.id = NEW.booking_id
    ) THEN
    RAISE EXCEPTION 'Kooptian[id=%] does not own booking[id=%]', NEW.kooptian_id, NEW.booking_id;
  END IF;
  RETURN NEW;
END;
$booking_invoice_schedule$ LANGUAGE plpgsql;

CREATE TRIGGER booking_invoice_schedule_trigger
  BEFORE INSERT ON booking_invoice_schedule
  FOR EACH ROW EXECUTE PROCEDURE booking_invoice_schedule__validate_kooptian();
