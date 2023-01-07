INSERT INTO raw_json (blob) SELECT DISTINCT named_fees FROM booking_revision ON CONFLICT DO NOTHING;
