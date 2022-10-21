BEGIN TRANSACTION;
ALTER TABLE "public"."stripe_checkout_session" DROP CONSTRAINT "stripe_checkout_session_pkey";

ALTER TABLE "public"."stripe_checkout_session"
    ADD CONSTRAINT "stripe_checkout_session_pkey" PRIMARY KEY ("kooptian_id");
COMMIT TRANSACTION;
