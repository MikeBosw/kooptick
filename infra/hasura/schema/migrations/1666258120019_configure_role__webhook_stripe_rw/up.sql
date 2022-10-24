-- I've disabled this migration because it wasn't working on the Google-hosted postgres instance

-- REVOKE ALL ON ALL TABLES IN SCHEMA pg_catalog FROM public, webhook_stripe_rw;
SELECT now();
