ALTER ROLE webhook_stripe_rw WITH login;
GRANT UPDATE ON webhook_stripe TO webhook_stripe_rw;
GRANT INSERT ON webhook_stripe TO webhook_stripe_rw;
GRANT DELETE ON webhook_stripe TO webhook_stripe_rw;
GRANT SELECT ON webhook_stripe TO webhook_stripe_rw;
