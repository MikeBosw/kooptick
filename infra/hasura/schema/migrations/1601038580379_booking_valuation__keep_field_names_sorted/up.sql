CREATE OR REPLACE FUNCTION sort_booking_customization_fields() RETURNS TRIGGER
    LANGUAGE plpgsql
    AS $$
BEGIN
  NEW.field_names := sort_array(NEW.field_names);
  RETURN NEW;
END;
$$;

CREATE TRIGGER booking_valuation__field_names__ensure_sorted
BEFORE INSERT OR UPDATE ON "booking_valuation"
FOR EACH ROW
EXECUTE PROCEDURE sort_booking_customization_fields();
