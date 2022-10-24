-- I've disabled this migration because it wasn't working on the Google-hosted postgres instance
-- GRANT USAGE ON SCHEMA hdb_catalog TO webhook_stripe_rw;
-- GRANT INSERT ON ALL TABLES IN SCHEMA hdb_catalog TO webhook_stripe_rw;
-- GRANT EXECUTE ON FUNCTION hdb_catalog."notify_hasura_webhook_stripe__on_insert_INSERT"() TO webhook_stripe_rw;
SELECT now();

