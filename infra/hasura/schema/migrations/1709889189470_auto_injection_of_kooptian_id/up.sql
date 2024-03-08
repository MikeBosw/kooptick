CREATE OR REPLACE FUNCTION inject_kooptian_id_from_realty() RETURNS TRIGGER
  LANGUAGE plpgsql
AS $$
BEGIN
  SELECT kooptian_id FROM realty WHERE id = NEW.realty_id INTO NEW.kooptian_id;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION inject_kooptian_id_from_client() RETURNS TRIGGER
  LANGUAGE plpgsql
AS $$
BEGIN
  SELECT kooptian_id FROM client WHERE id = NEW.client_id INTO NEW.kooptian_id;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION inject_kooptian_id_from_invoice() RETURNS TRIGGER
  LANGUAGE plpgsql
AS $$
BEGIN
  SELECT kooptian_id FROM invoice WHERE id = NEW.invoice_id INTO NEW.kooptian_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER booking__pre_upsert__set_kooptian_id_from_realty
  BEFORE INSERT OR UPDATE ON "booking"
  FOR EACH ROW
EXECUTE PROCEDURE inject_kooptian_id_from_realty();

CREATE TRIGGER invoice__pre_upsert__set_kooptian_id_from_client
  BEFORE INSERT OR UPDATE ON "invoice"
  FOR EACH ROW
EXECUTE PROCEDURE inject_kooptian_id_from_client();

CREATE TRIGGER invoice_no_revision__pre_upsert__set_kooptian_id_from_invoice
  BEFORE INSERT OR UPDATE ON "invoice_no_revision"
  FOR EACH ROW
EXECUTE PROCEDURE inject_kooptian_id_from_invoice();

CREATE TRIGGER invoice_activity__pre_upsert__set_kooptian_id_from_invoice
  BEFORE INSERT OR UPDATE ON "invoice_activity"
  FOR EACH ROW
EXECUTE PROCEDURE inject_kooptian_id_from_invoice();

CREATE TRIGGER invoice_booking__pre_upsert__set_kooptian_id_from_invoice
  BEFORE INSERT OR UPDATE ON "invoice_booking"
  FOR EACH ROW
EXECUTE PROCEDURE inject_kooptian_id_from_invoice();

CREATE TRIGGER invoice_email__pre_upsert__set_kooptian_id_from_invoice
  BEFORE INSERT OR UPDATE ON "invoice_email"
  FOR EACH ROW
EXECUTE PROCEDURE inject_kooptian_id_from_invoice();
