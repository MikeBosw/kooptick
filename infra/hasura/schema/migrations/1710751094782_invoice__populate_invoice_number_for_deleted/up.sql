UPDATE invoice
SET invoice_number = CAST(
    CASE
      WHEN name ~ '^Invoice\s+\d+$' THEN
        SUBSTRING(name FROM '\d+')
      WHEN name ~ '^Invoice\s+\d+\s+' THEN
        SUBSTRING(name FROM '\d+')
      ELSE
        NULL
      END AS integer)
WHERE name LIKE 'Invoice %'
AND deleted
AND invoice_number IS NULL
;
