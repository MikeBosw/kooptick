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
import { createBookingValuationDefault } from "../invoice/booking-computation"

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
    }
  }
`

const INSERT_BOOKING_VALUATION = gql`
  mutation InsertBookingValuation(
    $netIncomeFormula: jsonb!
    $namedFeeFormulas: jsonb!
    $kooptianId: uuid!
    $isDefault: Boolean!
  ) {
    insert_booking_valuation_one(
      object: {
        named_fee_formulas: $namedFeeFormulas
        net_income_formula: $netIncomeFormula
        is_default: $isDefault
        kooptian_id: $kooptianId
        field_names: "{''}"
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
    $id: uuid = ""
  ) {
    update_booking_valuation(
      _set: {
        named_fee_formulas: $namedFeeFormulas
        net_income_formula: $netIncomeFormula
        field_names: "{''}"
      }
      where: { id: { _eq: $id }, is_default: { _in: [false, true, $isDefault] } }
    ) {
      returning {
        named_fee_formulas
        net_income_formula
        id
        is_default
      }
    }
  }
`

let cached: BookingValuations

export interface BookingValuations {
  readonly bookingValuations: readonly BookingValuation[]
}

export const useBookingValuationStream = (): KtgResult<BookingValuations> => {
  if (!process.browser) {
    return { loading: true }
  }
  const { kooptian } = useAuth()
  if (!kooptian) {
    return { loading: false, error: NOT_SIGNED_IN }
  }
  const [subscribed, setSubscribed] = useState(false)
  const { data: info, error, loading, subscribeToMore } = useQuery<
    InitBookingValuationsQuery,
    InitBookingValuationsQueryVariables
  >(INIT_BOOKING_VALUATIONS, {
    variables: { username: kooptian.username },
    fetchPolicy: "cache-first",
  })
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
    })
    setSubscribed(true)
  }, [subscribed])
  if (cached && loading) {
    return { data: cached, loading: false }
  }
  if (error) {
    return { error, loading: false }
  }
  if (loading) {
    return { error, loading }
  }
  const data: BookingValuations = {
    bookingValuations:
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
  cached = data
  return { data, error, loading }
}

export const useInsertBookingValuation = (): ((
  valuation: BookingValuation
) => Promise<BookingValuation>) => {
  const { kooptian } = useAuth()
  const [update] = useMutation<
    InsertBookingValuationMutation,
    InsertBookingValuationMutationVariables
  >(INSERT_BOOKING_VALUATION)
  if (!kooptian) {
    throw new Error("Kooptian somehow was invited to create a booking without being logged in")
  }
  const kooptianId = kooptian.id
  return async (valuation: BookingValuation) => {
    const { data, errors } = await update({
      variables: {
        kooptianId,
        namedFeeFormulas: valuation.namedFees,
        netIncomeFormula: valuation.netIncome,
        isDefault: valuation.isDefault,
      },
    })
    if (errors) {
      throw new Error(`error creating booking: ${JsonSafe.stringify(errors)}`)
    }
    if (!data?.insert_booking_valuation_one?.id) {
      throw new Error(`error creating booking - no id was returned: ${JsonSafe.stringify(data)}`)
    }
    return valuation
  }
}

export const useUpdateBookingValuation = (): ((
  valuation: BookingValuation
) => Promise<BookingValuation>) => {
  const { kooptian } = useAuth()
  if (!kooptian) {
    throw new Error("non-logged-in Kooptian was somehow invited to update a booking valuation")
  }
  const [update] = useMutation<
    UpdateBookingValuationMutation,
    UpdateBookingValuationMutationVariables
  >(UPDATE_BOOKING_VALUATION, {
    optimisticResponse: ({ id, isDefault, namedFeeFormulas, netIncomeFormula }) => {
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

/** Do not call this directly. Use ValuationStore instead. */
export const useEnsureDefaultBookingValuation = (
  mutating: boolean,
  setMutating: (v: boolean) => void
): KtgResult<BookingValuation> => {
  const kind = "booking"
  const { data, error: readError, loading: readLoading } = useBookingValuationStream()
  const insertBookingValuation = useInsertBookingValuation()
  const [writeError, setWriteError] = useState<Error>()
  const [defaultValuation, setDefaultValuation] = useState(
    data?.bookingValuations.find((b) => b.isDefault)
  )
  useEffect(() => {
    if (
      readLoading ||
      readError ||
      !data ||
      data.bookingValuations === null ||
      data.bookingValuations === undefined
    ) {
      return
    }
    const currentDefault = data.bookingValuations.find((b) => b.isDefault)
    if (currentDefault) {
      console.log(`found default ${kind} valuation:`, currentDefault)
      if (currentDefault.id !== defaultValuation?.id) {
        setDefaultValuation(currentDefault)
      }
      return
    }
    if (mutating) {
      console.log(`not creating default ${kind} valuation because that is underway`)
      return
    }
    console.log(`will create default ${kind} valuation:`, defaultValuation)
    setMutating(true)
    insertBookingValuation(createBookingValuationDefault())
      .then((valuation) => {
        console.log(`created default ${kind} valuation:`, valuation)
        setDefaultValuation(valuation)
      })
      .catch((e) => {
        console.error(`could not create ${kind} booking valuation`, e)
        setWriteError(e)
      })
      .finally(() => setMutating(false))
  }, [data, readError, readLoading])
  const error: Error | undefined = readError || writeError
  if (error) {
    return { error, loading: readLoading }
  }
  if (readLoading || !defaultValuation) {
    return { loading: true }
  }
  return { data: defaultValuation, loading: false }
}
