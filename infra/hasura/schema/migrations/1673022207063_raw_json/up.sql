CREATE TABLE raw_json (
    blob jsonb,
    id text GENERATED ALWAYS AS (encode(sha512(blob::text::bytea), 'hex')) STORED PRIMARY KEY
);
