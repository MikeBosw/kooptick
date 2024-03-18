UPDATE invoice
SET invoice_number = (SELECT COALESCE(MIN(invoice_number), 0) - 1 FROM invoice)
WHERE name LIKE 'Invoice %'
AND deleted
AND invoice_number IS NULL
;
