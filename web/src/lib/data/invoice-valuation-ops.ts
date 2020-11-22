// something is wrong with this. try deleting the default invoice valuation and see what happens
// when you load http://localhost:3000/onboard/verify and click Continue

import { useEffect, useState } from "react"
import { KtgResult } from "../ktg/ktg"
import { useAuth } from "../auth/auth-context"
import { NOT_SIGNED_IN } from "../error/error"
import { gql, useMutation, useQuery } from "@apollo/client"
import {
  InitInvoiceValuationsQuery,
  InitInvoiceValuationsQueryVariables,
  InsertInvoiceValuationMutation,
  InsertInvoiceValuationMutationVariables,
  StreamInvoiceValuationsSubscription,
  StreamInvoiceValuationsSubscriptionVariables,
} from "../../generated/graphql"
import { invoiceValuationFromKtg } from "./transform/invoice-valuation-transform"
import JsonSafe from "../../lib/json-safe"
import { InvoiceValuation } from "../../entity/invoice-valuation"
import uuid4 from "../uuid4"
import { createInvoiceValuationDefault } from "../invoice/invoice-computation"
import BookingValuation from "../../entity/booking-valuation"

export interface InvoiceValuations {
  readonly invoiceValuations: readonly InvoiceValuation[]
}

// see https://github.com/apollographql/apollo-client/issues/5267 for why we have two ~ identical
// invoice valuation fetches.

const INIT_INVOICE_VALUATIONS = gql`
  query InitInvoiceValuations($username: String!) {
    invoice_valuation(where: { kooptian: { username: { _eq: $username } } }) {
      id
      formula
      isDefault
    }
  }
`

const STREAM_INVOICE_VALUATIONS = gql`
  subscription StreamInvoiceValuations($username: String!) {
    invoice_valuation(where: { kooptian: { username: { _eq: $username } } }) {
      id
      formula
      isDefault
    }
  }
`

const INSERT_INVOICE_VALUATION = gql`
  mutation InsertInvoiceValuation(
    $kooptianId: uuid!
    $id: uuid!
    $isDefault: Boolean!
    $formula: jsonb!
  ) {
    insert_invoice_valuation_one(
      object: { id: $id, isDefault: $isDefault, kooptianId: $kooptianId, formula: $formula }
    ) {
      id
    }
  }
`

export const useInsertInvoiceValuation = (): ((
  valuation: InvoiceValuation
) => Promise<InvoiceValuation>) => {
  const { kooptian } = useAuth()
  const [update] = useMutation<
    InsertInvoiceValuationMutation,
    InsertInvoiceValuationMutationVariables
  >(INSERT_INVOICE_VALUATION)
  if (!kooptian) {
    throw new Error("Kooptian somehow was invited to create a invoice without being logged in")
  }
  const kooptianId = kooptian.id
  return async (valuation: InvoiceValuation) => {
    const id = uuid4()
    const { data, errors } = await update({
      variables: {
        id,
        kooptianId,
        isDefault: valuation.isDefault,
        formula: valuation.formula,
      },
      optimisticResponse: () => {
        return {
          __typename: "mutation_root",
          insert_invoice_valuation_one: {
            __typename: "invoice_valuation",
            id,
          },
        }
      },
    })
    if (errors) {
      throw new Error(`error creating invoice: ${JsonSafe.stringify(errors)}`)
    }
    if (!data?.insert_invoice_valuation_one?.id) {
      throw new Error(`error creating invoice - no id was returned: ${JsonSafe.stringify(data)}`)
    }
    return valuation
  }
}

export const useInvoiceValuationStream = (): KtgResult<InvoiceValuations> => {
  if (!process.browser) {
    return { loading: true }
  }
  const { kooptian } = useAuth()
  if (!kooptian) {
    return { loading: false, error: NOT_SIGNED_IN }
  }
  const [subscribed, setSubscribed] = useState(false)
  const { data: info, error, loading, subscribeToMore } = useQuery<
    InitInvoiceValuationsQuery,
    InitInvoiceValuationsQueryVariables
  >(INIT_INVOICE_VALUATIONS, {
    variables: { username: kooptian.username },
    fetchPolicy: "cache-first",
  })
  useEffect(() => {
    if (subscribed) {
      return
    }
    console.log("subscribing to invoice valuation stream")
    subscribeToMore<
      StreamInvoiceValuationsSubscription,
      StreamInvoiceValuationsSubscriptionVariables
    >({
      document: STREAM_INVOICE_VALUATIONS,
      variables: { username: kooptian.username },
    })
    setSubscribed(true)
  }, [subscribed])
  if (error) {
    return { error, loading: false }
  }
  if (loading) {
    return { error, loading }
  }
  const data: InvoiceValuations = {
    invoiceValuations:
      info?.invoice_valuation
        .filter((v) => {
          try {
            invoiceValuationFromKtg(v)
            return true
          } catch (e) {
            console.error(`ignoring invalid invoice valuation: ${JsonSafe.stringify(v)}`, e)
            return false
          }
        })
        .map((v) => invoiceValuationFromKtg(v)) || [],
  }
  return { data, error, loading }
}

/** Do not call this directly. Use ValuationStore instead. */
export const useEnsureDefaultInvoiceValuation = (
  mutating: boolean,
  setMutating: (v: boolean) => void
): KtgResult<InvoiceValuation> => {
  const kind = "invoice"
  const { data, error: readError, loading: readLoading } = useInvoiceValuationStream()
  const insertInvoiceValuation = useInsertInvoiceValuation()
  const [writeError, setWriteError] = useState<Error>()
  const [defaultValuation, setDefaultValuation] = useState(
    data?.invoiceValuations.find((b) => b.isDefault)
  )
  useEffect(() => {
    if (
      readLoading ||
      readError ||
      !data ||
      data.invoiceValuations === null ||
      data.invoiceValuations === undefined
    ) {
      console.log(`not creating default ${kind} valuation because data is pending`)
      return
    }
    const currentDefault = data.invoiceValuations.find((b) => b.isDefault)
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
    insertInvoiceValuation(createInvoiceValuationDefault())
      .then((valuation) => {
        console.log("created default invoice valuation:", valuation)
        setDefaultValuation(valuation)
      })
      .catch((e) => {
        console.error(`could not create default ${kind} valuation`, e)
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
