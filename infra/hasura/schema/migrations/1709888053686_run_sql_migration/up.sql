UPDATE invoice_booking_revision
SET kooptian_id = ik.kooptian_id
FROM (
       SELECT inr.invoice_id, invoice.kooptian_id
       FROM invoice_booking_revision inr INNER JOIN invoice ON invoice.id = inr.invoice_id
       ) AS ik
WHERE invoice_booking_revision.invoice_id = ik.invoice_id;
