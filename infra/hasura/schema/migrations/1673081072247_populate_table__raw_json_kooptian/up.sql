INSERT INTO raw_json_kooptian (raw_json_id, kooptian_id) 
SELECT DISTINCT encode(sha512(named_fees::text::bytea), 'hex'), kooptian_id 
FROM booking_revision br 
INNER JOIN realty_revision rr ON br.realty_id = rr.id AND br.realty_revision = rr.revision;
