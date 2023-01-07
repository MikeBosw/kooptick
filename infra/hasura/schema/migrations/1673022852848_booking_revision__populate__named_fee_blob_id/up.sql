UPDATE booking_revision SET named_fees_blob_id = encode(sha512(((named_fees)::text)::bytea), 'hex'::text);
