CREATE TRIGGER invoice_activity_revision_trigger
    BEFORE INSERT OR UPDATE ON invoice_activity
    FOR EACH ROW EXECUTE PROCEDURE upsert_invoice_activity_with_auto_revisions();
