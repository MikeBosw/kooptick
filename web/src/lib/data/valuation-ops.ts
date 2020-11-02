import { gql, useMutation, useSubscription } from "@apollo/client"
import { KtgResult } from "../ktg/ktg"
import { useAuth } from "../auth/auth-context"
import { NOT_SIGNED_IN } from "../error/error"
import {
  GetBookingValuationsSubscription,
  GetBookingValuationsSubscriptionVariables,
  InsertBookingValuationMutation,
  InsertBookingValuationMutationVariables,
} from "../../generated/graphql"
import { BookingValuation } from "../../entity/booking-valuation"
import { bookingValuationFromKtg } from "./transform/booking-valuation-transform"
import JsonSafe from "../json-safe"
import { useEffect, useState } from "react"
import { DEFAULT_BOOKING_VALUATION } from "../invoice/booking-computation"

const STREAM_BOOKING_VALUATIONS = gql`
  subscription GetBookingValuations($username: String!) {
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

let cached: Valuations

interface Valuations {
  readonly bookingValuations: readonly BookingValuation[]
}

export const useValuationStream = (): KtgResult<Valuations> => {
  if (!process.browser) {
    return { loading: true }
  }
  const { kooptian } = useAuth()
  if (!kooptian) {
    return { loading: false, error: NOT_SIGNED_IN }
  }
  const { data: info, error, loading } = useSubscription<
    GetBookingValuationsSubscription,
    GetBookingValuationsSubscriptionVariables
  >(STREAM_BOOKING_VALUATIONS, { variables: { username: kooptian.username } })
  if (cached && loading) {
    return { data: cached, loading: false }
  }
  if (error) {
    return { error, loading: false }
  }
  if (loading) {
    return { error, loading }
  }
  const data: Valuations = {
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

export const useCreateBookingValuation = (): ((valuation: BookingValuation) => Promise<void>) => {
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
    const { errors } = await update({
      variables: {
        kooptianId,
        namedFeeFormulas: valuation.namedFees,
        netIncomeFormula: valuation.netIncome,
        isDefault: valuation.default,
      },
    })
    if (errors) {
      throw new Error(`error starting import: ${JsonSafe.stringify(errors)}`)
    }
  }
}

export const useEnsureDefaultBookingValuation = (): { created: boolean } => {
  const { data, error, loading } = useValuationStream()
  const createBookingValuation = useCreateBookingValuation()
  const [isCreating, setIsCreating] = useState(false)
  const [created, setCreated] = useState(!!data?.bookingValuations.find((b) => b.default))
  useEffect(() => {
    if (
      created ||
      isCreating ||
      loading ||
      error ||
      !data ||
      data.bookingValuations === null ||
      data.bookingValuations === undefined
    ) {
      return
    }
    if (data.bookingValuations.find((b) => b.default)) {
      return
    }
    setIsCreating(true)
    createBookingValuation(DEFAULT_BOOKING_VALUATION)
      .then(() => {
        console.log("created default booking valuation")
        setCreated(true)
      })
      .catch((e) => {
        console.error("could not create default booking valuation", e)
      })
  }, [data, error, loading, isCreating])
  return { created }
}
