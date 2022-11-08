import { gql } from "@apollo/client"
import { NamedKtgResult } from "../ktg/ktg"
import { useStream } from "./data-ops"
import {
  InitCheckoutSessionQuery,
  InitKubscriptionQuery,
  InitKubscriptionTiersQuery,
  KooptianSubscription,
  StripeCheckoutSession,
} from "../../generated/graphql"
import Arrays from "../arrays"
import { plansFromKtg, KubscriptionPlans } from "./transform/kubscription-transform"

Arrays.extend()

const INIT_KUBSCRIPTION = gql`
  query InitKubscription($username: String!) {
    kooptian_subscription(where: { kooptian: { username: { _eq: $username } } }) {
      tier_active
      tier_last_activated
      tier_preferred
      when_created
      when_last_paid
      when_payment_due
      cancelled_by_kooptian
    }
  }
`

const STREAM_KUBSCRIPTION = gql`
  subscription StreamKubscription($username: String!) {
    kooptian_subscription(where: { kooptian: { username: { _eq: $username } } }) {
      tier_active
      tier_last_activated
      tier_preferred
      when_created
      when_last_paid
      when_payment_due
      cancelled_by_kooptian
    }
  }
`

const INIT_CHECKOUT_SESSION = gql`
  query InitCheckoutSession($username: String!) {
    stripe_checkout_session(where: { kooptian: { username: { _eq: $username } } }) {
      checkout_url
      when_expired
      when_created
    }
  }
`

const STREAM_CHECKOUT_SESSION = gql`
  subscription StreamCheckoutSession($username: String!) {
    stripe_checkout_session(where: { kooptian: { username: { _eq: $username } } }) {
      checkout_url
      when_expired
      when_created
    }
  }
`

export type Kubscription = Omit<
  KooptianSubscription,
  "kooptian" | "kooptian_id" | "last_stripe_subscription_item_id" | "__typename"
>

export const useKubscription = (): NamedKtgResult<Kubscription | null> => {
  return useStream<InitKubscriptionQuery, Kubscription | null>(
    "kubscription",
    INIT_KUBSCRIPTION,
    STREAM_KUBSCRIPTION,
    (data) => {
      return data.kooptian_subscription.first() || null
    }
  )
}

export type CheckoutSession = Omit<
  StripeCheckoutSession,
  "kooptian" | "kooptian_id" | "stripe_id" | "__typename"
>

export const useCheckoutSession = (): NamedKtgResult<CheckoutSession | null> => {
  return useStream<InitCheckoutSessionQuery, CheckoutSession | null>(
    "Stripe checkout session",
    INIT_CHECKOUT_SESSION,
    STREAM_CHECKOUT_SESSION,
    (data) => {
      return data.stripe_checkout_session.first() || null
    }
  )
}

const INIT_KUBSCRIPTION_TIERS = gql`
  query InitKubscriptionTiers {
    kubscription_tier {
      id
      flat_rate_cents
      realties_included
      cents_per_additional
    }
  }
`

const STREAM_KUBSCRIPTION_TIERS = gql`
  subscription StreamKubscriptionTiers {
    kubscription_tier {
      id
      flat_rate_cents
      realties_included
      cents_per_additional
    }
  }
`

export const useKubscriptionPlans = (): NamedKtgResult<KubscriptionPlans> => {
  return useStream<InitKubscriptionTiersQuery, KubscriptionPlans>(
    "kubscription tiers",
    INIT_KUBSCRIPTION_TIERS,
    STREAM_KUBSCRIPTION_TIERS,
    (data) => {
      return plansFromKtg(data.kubscription_tier)
    }
  )
}
