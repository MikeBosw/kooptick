CREATE VIEW invoice_activity_revision_latest AS 
    SELECT id, MAX(revision) AS revision FROM invoice_activity_revision GROUP BY id;
    
CREATE VIEW invoice_booking_revision_latest AS 
    SELECT id, MAX(revision) AS revision FROM invoice_activity_revision GROUP BY id;
