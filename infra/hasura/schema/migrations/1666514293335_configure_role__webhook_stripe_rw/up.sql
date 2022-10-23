-- ensure event_tracking_number smoothly increases from 1 to infinity without skipping
-- no reason for the Stripe webhook to update or delete events anyways
REVOKE UPDATE ON webhook_stripe FROM webhook_stripe_rw;
REVOKE DELETE ON webhook_stripe FROM webhook_stripe_rw;
