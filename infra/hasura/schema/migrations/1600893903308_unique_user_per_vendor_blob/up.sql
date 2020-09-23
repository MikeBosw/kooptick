ALTER TABLE import_request DROP CONSTRAINT import_request_vendor_blob_key;
ALTER TABLE import_request
  ADD CONSTRAINT unique_user_per_vendor_blob
  EXCLUDE USING gist (
            ((blob->>'apiKey')::text) gist_text_ops WITH =,
            kooptian_id WITH <>
  );
