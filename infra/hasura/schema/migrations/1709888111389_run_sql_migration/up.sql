UPDATE invoice_email
SET kooptian_id = ik.kooptian_id
FROM (
       SELECT inr.invoice_id, invoice.kooptian_id
       FROM invoice_email inr INNER JOIN invoice ON invoice.id = inr.invoice_id
       ) AS ik
WHERE invoice_email.invoice_id = ik.invoice_id;
