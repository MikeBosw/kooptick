DROP INDEX invoice_email__only_one_unacked_email_per_invoice_id;

CREATE UNIQUE INDEX invoice_email__only_one_unterminated_email_per_invoice_id
    ON invoice_email(invoice_id, terminated)
    WHERE NOT terminated;
