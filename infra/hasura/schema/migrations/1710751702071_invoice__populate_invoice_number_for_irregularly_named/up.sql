CREATE SEQUENCE irregular_invoice_number_seq START WITH -1 INCREMENT BY -1;

UPDATE invoice SET invoice_number = nextval('irregular_invoice_number_seq') WHERE invoice_number IS NULL AND name NOT LIKE 'Invoice %';
