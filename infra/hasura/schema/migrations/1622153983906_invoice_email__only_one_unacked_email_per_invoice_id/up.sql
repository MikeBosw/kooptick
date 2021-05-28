CREATE UNIQUE INDEX invoice_email__only_one_unacked_email_per_invoice_id 
ON invoice_email(invoice_id, when_acked)
WHERE when_acked IS NULL;
