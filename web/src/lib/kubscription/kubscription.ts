import { be } from "../nulls"

export const STRIPE_CUSTOMER_PORTAL_URL = be(
  process.env.NEXT_PUBLIC_STRIPE_CUSTOMER_PORTAL_URL,
  "no Stripe customer portal URL specified at build-time"
)
