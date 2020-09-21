ALTER TABLE invoice_activity ADD COLUMN starting_at_invoice_revision INTEGER NOT NULL;
ALTER TABLE invoice_activity_revision ADD COLUMN starting_at_invoice_revision INTEGER NOT NULL;
ALTER TABLE invoice_booking ADD COLUMN starting_at_invoice_revision INTEGER NOT NULL;
ALTER TABLE invoice_booking_revision ADD COLUMN starting_at_invoice_revision INTEGER NOT NULL;
