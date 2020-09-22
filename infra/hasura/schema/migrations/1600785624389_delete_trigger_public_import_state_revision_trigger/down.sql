CREATE TRIGGER "import_state_revision_trigger"
AFTER INSERT ON "public"."import_state"
FOR EACH ROW EXECUTE FUNCTION insert_import_state_revision();
