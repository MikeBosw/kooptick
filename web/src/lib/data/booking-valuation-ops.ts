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

interface BookingValuations {
  readonly valuations: readonly BookingValuation[]
}

// see https://github.com/apollographql/apollo-client/issues/5267 for why we have two ~ identical
// booking valuation fetches.

export const INIT_BOOKING_VALUATIONS = gql`
  query InitBookingValuations($username: String!) {
    booking_valuation(where: { kooptian: { username: { _eq: $username } } }) {
      id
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
        is_default
        isPlaceholder
      }
    }
  }
`

export const useBookingValuationStream = (): KtgResult<BookingValuations> => {
  if (!process.browser) {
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
  >(UPDATE_BOOKING_VALUATION, {
    optimisticResponse: ({ id, isDefault, namedFeeFormulas, netIncomeFormula, isPlaceholder }) => {
      return {
        __typename: "mutation_root",
        update_booking_valuation: {
          __typename: "booking_valuation_mutation_response",
          returning: [
            {
              __typename: "booking_valuation",
              id,
              is_default: isDefault,
              named_fee_formulas: namedFeeFormulas,
              net_income_formula: netIncomeFormula,
              isPlaceholder,
            },
          ],
        },
      }
    },
  })
  return async (valuation: BookingValuation) => {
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
