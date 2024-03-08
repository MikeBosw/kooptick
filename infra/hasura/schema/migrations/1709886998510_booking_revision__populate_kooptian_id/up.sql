UPDATE booking_revision
SET kooptian_id = bk.kooptian_id
FROM (
    SELECT b.id as booking_id, r.kooptian_id 
    FROM booking b 
    INNER JOIN realty r ON r.id = b.realty_id
) AS bk
WHERE booking_revision.id = bk.booking_id;
