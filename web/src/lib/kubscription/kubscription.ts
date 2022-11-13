import { be } from "../nulls"
import { Kubscription } from "../data/kubscription-ops"
import moment from "moment/moment"

export const STRIPE_CUSTOMER_PORTAL_URL = be(
  process.env.NEXT_PUBLIC_STRIPE_CUSTOMER_PORTAL_URL,
  "no Stripe customer portal URL specified at build-time"
)

export const isWithinTourPeriod = (kubscription: Kubscription): boolean => {
  return moment().isBefore(moment(kubscription.when_created).add(1, "day"))
}
