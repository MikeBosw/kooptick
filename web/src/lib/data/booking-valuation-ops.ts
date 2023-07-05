import { gql, useMutation, useQuery } from "@apollo/client"
import { KtgResult } from "../ktg/ktg"
import { useAuth } from "../auth/auth-context"
import { NOT_SIGNED_IN } from "../error/error"
import {
  InitBookingValuationsQuery,
  InitBookingValuationsQueryVariables,
  InsertBookingValuationMutation,
  InsertBookingValuationMutationVariables,
  StreamBookingValuationsSubscription,
  StreamBookingValuationsSubscriptionVariables,
  UpdateBookingValuationMutation,
  UpdateBookingValuationMutationVariables,
} from "../../generated/graphql"
import BookingValuation from "../../entity/booking-valuation"
import { bookingValuationFromKtg } from "./transform/booking-valuation-transform"
import JsonSafe from "../json-safe"
import { useEffect, useState } from "react"
import { bookingValuationCopy } from "../invoice/booking-computation"
import { Env } from "../env/env"
import { useStream } from "./data-ops"
import { useAlerts } from "../alerts/alerts-context"

interface BookingValuations {
  readonly valuations: readonly BookingValuation[]
}

// see https://github.com/apollographql/apollo-client/issues/5267 for why we have two ~ identical
// booking valuation fetches.

export const INIT_BOOKING_VALUATIONS = gql`
  query InitBookingValuations($username: String!) {
    booking_valuation(where: { kooptian: { username: { _eq: $username } } }) {
      id
      booking_valuation_revisions_aggregate {
        aggregate {
          max {
            revision
          }
        }
      }
      named_fee_formulas
      net_income_formula
      is_default
      field_names
      isPlaceholder
    }
  }
`

export const STREAM_BOOKING_VALUATIONS = gql`
  subscription StreamBookingValuations($username: String!) {
    booking_valuation(where: { kooptian: { username: { _eq: $username } } }) {
      id
      booking_valuation_revisions_aggregate {
        aggregate {
          max {
            revision
          }
        }
      }
      named_fee_formulas
      net_income_formula
      is_default
      field_names
      isPlaceholder
    }
  }
`

export const INIT_DEFAULT_BOOKING_VALUATION = gql`
  query InitDefaultBookingValuation($username: String!) {
    booking_valuation(
      where: { kooptian: { username: { _eq: $username } }, is_default: { _eq: true } }
    ) {
      id
      booking_valuation_revisions_aggregate {
        aggregate {
          max {
            revision
          }
        }
      }
      named_fee_formulas
      net_income_formula
      is_default
      field_names
      isPlaceholder
    }
  }
`

export const STREAM_DEFAULT_BOOKING_VALUATION = gql`
  subscription StreamDefaultBookingValuation($username: String!) {
    booking_valuation(
      where: { kooptian: { username: { _eq: $username } }, is_default: { _eq: true } }
    ) {
      id
      booking_valuation_revisions_aggregate {
        aggregate {
          max {
            revision
          }
        }
      }
      named_fee_formulas
      net_income_formula
      is_default
      field_names
      isPlaceholder
    }
  }
`

const INSERT_BOOKING_VALUATION = gql`
  mutation InsertBookingValuation(
    $netIncomeFormula: jsonb!
    $namedFeeFormulas: jsonb!
    $kooptianId: uuid!
    $isDefault: Boolean!
    $isPlaceholder: Boolean!
  ) {
    insert_booking_valuation_one(
      object: {
        named_fee_formulas: $namedFeeFormulas
        net_income_formula: $netIncomeFormula
        is_default: $isDefault
        kooptian_id: $kooptianId
        field_names: "{''}"
        isPlaceholder: $isPlaceholder
      }
    ) {
      id
      booking_valuation_revisions_aggregate {
        aggregate {
          max {
            revision
          }
        }
      }
    }
  }
`

const UPDATE_BOOKING_VALUATION = gql`
  mutation UpdateBookingValuation(
    $netIncomeFormula: jsonb!
    $namedFeeFormulas: jsonb!
    $isDefault: Boolean!
    $id: uuid!
    $isPlaceholder: Boolean!
  ) {
    update_booking_valuation(
      _set: {
        named_fee_formulas: $namedFeeFormulas
        net_income_formula: $netIncomeFormula
        field_names: "{''}"
        isPlaceholder: $isPlaceholder
      }
      where: { id: { _eq: $id }, is_default: { _in: [false, true, $isDefault] } }
    ) {
      returning {
        named_fee_formulas
        net_income_formula
        id
        booking_valuation_revisions_aggregate {
          aggregate {
            max {
              revision
            }
          }
        }
        is_default
        isPlaceholder
      }
    }
  }
`

export const useDefaultBookingValuationStream = () => {
  const { alerter } = useAlerts()
  return useStream<InitBookingValuationsQuery, BookingValuation | undefined>(
    "default booking valuation",
    INIT_DEFAULT_BOOKING_VALUATION,
    STREAM_DEFAULT_BOOKING_VALUATION,
    {
      reify: (data) => {
        const defaults = data.booking_valuation.filter((valuation) => valuation.is_default)
        if (defaults.length > 1) {
          alerter.alertAdmin(
            "more than one default booking valuation exists for Kooptian",
            `found default booking valuations with the following ids: ${defaults.map((v) => v.id)}`,
            defaults
          )
        }
        const valid = defaults.filter((v) => {
          try {
            bookingValuationFromKtg(v, "validate")
            return true
          } catch (e) {
            alerter.alertAdmin("found invalid default booking valuation", `${JSON.stringify(v)}`, e)
            return false
          }
        })
        if (valid.length === 0) {
          return undefined
        }
        return bookingValuationFromKtg(valid[0], "validate")
      },
    },
    undefined
  )
}

export const useBookingValuationStream = (): KtgResult<BookingValuations> => {
  if (!Env.browser) {
    return { loading: true }
  }
  const { kooptian } = useAuth()
  if (!kooptian) {
    return { loading: false, error: NOT_SIGNED_IN }
  }
  const [subscribed, setSubscribed] = useState(false)
  const {
    data: info,
    error,
    loading,
    subscribeToMore,
  } = useQuery<InitBookingValuationsQuery, InitBookingValuationsQueryVariables>(
    INIT_BOOKING_VALUATIONS,
    {
      variables: { username: kooptian.username },
      fetchPolicy: "cache-first",
    }
  )
  useEffect(() => {
    if (subscribed) {
      return
    }
    console.log("subscribing to booking valuation stream")
    subscribeToMore<
      StreamBookingValuationsSubscription,
      StreamBookingValuationsSubscriptionVariables
    >({
      document: STREAM_BOOKING_VALUATIONS,
      variables: { username: kooptian.username },
      updateQuery: (previousQueryResult, { subscriptionData }) => {
        if (!subscriptionData.data) {
          return previousQueryResult
        }
        return {
          __typename: "query_root",
          booking_valuation: subscriptionData.data.booking_valuation,
        }
      },
    })
    setSubscribed(true)
  }, [subscribed])
  if (error) {
    return { error, loading: false }
  }
  if (loading) {
    return { error, loading }
  }
  const data: BookingValuations = {
    valuations:
      info?.booking_valuation
        .filter((v) => {
          try {
            bookingValuationFromKtg(v, "validate")
            return true
          } catch (e) {
            console.error(`ignoring invalid booking valuation: ${JsonSafe.stringify(v)}`, e)
            return false
          }
        })
        .map((v) => bookingValuationFromKtg(v, "validate")) || [],
  }
  return { data, error, loading }
}

export const useCreateBookingValuation = (): ((
  valuation: BookingValuation
) => Promise<BookingValuation>) => {
  const { kooptian } = useAuth()
  if (!kooptian) {
    return async () => {
      throw new Error("not logged in")
    }
  }
  const [update] = useMutation<
    InsertBookingValuationMutation,
    InsertBookingValuationMutationVariables
  >(INSERT_BOOKING_VALUATION)
  return async (valuation: BookingValuation) => {
    if (!kooptian) {
      throw new Error("Kooptian somehow was invited to create a booking without being logged in")
    }
    const kooptianId = kooptian.id
    const { data, errors } = await update({
      variables: {
        kooptianId,
        namedFeeFormulas: valuation.namedFees,
        netIncomeFormula: valuation.netIncome,
        isDefault: valuation.isDefault,
        isPlaceholder: valuation.isPlaceholder,
      },
    })
    if (errors) {
      throw new Error(`error creating booking: ${JsonSafe.stringify(errors)}`)
    }
    const id = data?.insert_booking_valuation_one?.id
    if (!id) {
      throw new Error(`error creating booking - no id was returned: ${JsonSafe.stringify(data)}`)
    }
    const result = bookingValuationCopy(valuation, { id })
    console.log("created booking valuation:", result)
    return result
  }
}

export const useUpdateBookingValuation = (): ((
  valuation: BookingValuation
) => Promise<BookingValuation>) => {
  const [update] = useMutation<
    UpdateBookingValuationMutation,
    UpdateBookingValuationMutationVariables
  >(UPDATE_BOOKING_VALUATION)
  return async (valuation: BookingValuation) => {
    if (valuation.netIncome.codeVersion === undefined) {
      throw new Error("cannot update booking valuation without code version")
    }
    const { data, errors } = await update({
      variables: {
        id: valuation.id,
        namedFeeFormulas: valuation.namedFees,
        netIncomeFormula: valuation.netIncome,
        isDefault: valuation.isDefault,
        isPlaceholder: valuation.isPlaceholder,
      },
    })
    if (errors) {
      throw new Error(`error updating booking: ${JsonSafe.stringify(errors)}`)
    }
    if (!data?.update_booking_valuation?.returning.length) {
      throw new Error(`error updating booking - no id was returned: ${JsonSafe.stringify(data)}`)
    }
    return valuation
  }
}
