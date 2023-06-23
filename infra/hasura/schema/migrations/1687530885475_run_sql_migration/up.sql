CREATE OR REPLACE FUNCTION realty_email__validate_kooptian() RETURNS TRIGGER AS $realty_email$
BEGIN
  IF NOT EXISTS (
      SELECT k.id FROM kooptian k
                         INNER JOIN realty r ON k.id = r.kooptian_id
      WHERE k.id = NEW.kooptian_id AND r.id = NEW.realty_id
    ) THEN
    RAISE EXCEPTION 'Kooptian[id=%] does not own realty[id=%]', NEW.kooptian_id, NEW.realty_id;
  END IF;
  RETURN NEW;
END;
$realty_email$ LANGUAGE plpgsql;

CREATE TRIGGER realty_email_trigger
  BEFORE INSERT ON realty_email
  FOR EACH ROW EXECUTE PROCEDURE realty_email__validate_kooptian();
