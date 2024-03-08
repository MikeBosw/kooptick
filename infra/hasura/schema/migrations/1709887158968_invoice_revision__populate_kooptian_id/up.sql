UPDATE invoice_revision
SET kooptian_id = ck.kooptian_id
FROM (
    SELECT i.id as invoice_id, c.kooptian_id 
    FROM invoice i INNER JOIN client c
    ON i.client_id = c.id
) AS ck
WHERE invoice_revision.id = ck.invoice_id;
