CREATE TRIGGER "import_state_blob_revision_trigger"
AFTER UPDATE ON "public"."import_state"
FOR EACH ROW EXECUTE FUNCTION insert_import_state_blob_revision();
