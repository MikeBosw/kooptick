UPDATE invoice_activity
SET kooptian_id = ik.kooptian_id
FROM (
       SELECT inr.invoice_id, invoice.kooptian_id
       FROM invoice_activity inr INNER JOIN invoice ON invoice.id = inr.invoice_id
       ) AS ik
WHERE invoice_activity.invoice_id = ik.invoice_id;
