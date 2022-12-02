import { gql } from "@apollo/client"
import { NamedKtgResult } from "../ktg/ktg"
import { useStream, useUpdate } from "./data-ops"
import {
  InitCheckoutSessionQuery,
  InitKubscriptionQuery,
  InitKubscriptionTiersQuery,
  KooptianSubscription,
  StripeCheckoutSession,
  UpsertKubscriptionMutation,
} from "../../generated/graphql"
import Arrays from "../arrays"
import {
  KubscriptionPlans,
  KubscriptionTier,
  plansFromKtg,
} from "./transform/kubscription-transform"
import { toSentenceCase } from "../text/text"
import { useAuth, useKooptian } from "../auth/auth-context"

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

const UPSERT_KUBSCRIPTION = gql`
  mutation UpsertKubscription($kooptian_id: uuid!, $value: String!) {
    insert_kooptian_subscription_one(
      on_conflict: {
        constraint: kooptian_subscription_pkey
        update_columns: [tier_preferred]
        where: { kooptian: { id: { _eq: $kooptian_id } } }
      }
      object: { tier_preferred: $value, kooptian_id: $kooptian_id }
    ) {
      tier_preferred
    }
  }
`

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

export type Kubscription = Omit<
  KooptianSubscription,
  "kooptian" | "kooptian_id" | "last_stripe_subscription_item_id" | "__typename"
> & { tier_preferred: KubscriptionTier }

const kubscriptionTierFromDb = (tierPreferred: string) =>
  tierPreferred.toLowerCase().trim() === "starter" ? "starter" : "pro"

export const useKubscription = (): NamedKtgResult<Kubscription | null> => {
  const { kooptian } = useAuth()
  const result = useStream<InitKubscriptionQuery, Kubscription | null>(
    "kubscription",
    INIT_KUBSCRIPTION,
    STREAM_KUBSCRIPTION,
    (data) => {
      const kubscription = data.kooptian_subscription.first()
      if (!kubscription) {
        return null
      }
      const tierPreferred = kubscription.tier_preferred
      return {
        ...kubscription,
        tier_preferred: kubscriptionTierFromDb(tierPreferred),
      }
    }
  )
  if (kooptian?.username === "info@booknola.com") {
    const fake: Kubscription = {
      tier_active: "pro",
      tier_last_activated: "pro",
      cancelled_by_kooptian: false,
      tier_preferred: "pro",
      when_created: "long ago",
      when_last_paid: "long ago",
      when_payment_due: "way later",
    }
    return {
      data: fake,
      loading: false,
      error: undefined,
      name: "kubscription",
    }
  }
  return result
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

export const useKubscriptionPlans = (): NamedKtgResult<KubscriptionPlans> => {
  return useStream<InitKubscriptionTiersQuery, KubscriptionPlans>(
    "kubscription tiers",
    INIT_KUBSCRIPTION_TIERS,
    STREAM_KUBSCRIPTION_TIERS,
    (data) => {
      return plansFromKtg(data.kubscription_tier)
    },
    "no-username"
  )
}

export const useUpsertKubscriptionTier = (): ((
  value: KubscriptionTier
) => Promise<KubscriptionTier>) => {
  const update = useUpdate<string, UpsertKubscriptionMutation>(
    "upsert kubscription",
    UPSERT_KUBSCRIPTION,
    ({ value }) => ({
      __typename: "mutation_root",
      insert_kooptian_subscription_one: {
        __typename: "kooptian_subscription",
        tier_preferred: value,
      },
    }),
    { kooptian_id: true, username: false }
  )
  return (tier) => {
    return update(toSentenceCase(tier)).then(kubscriptionTierFromDb)
  }
}
