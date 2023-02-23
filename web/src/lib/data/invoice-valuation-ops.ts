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
import { Env } from "../env/env"

interface InvoiceValuations {
  readonly valuations: readonly InvoiceValuation[]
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

export const useCreateInvoiceValuation = (): ((
  valuation: InvoiceValuation
) => Promise<InvoiceValuation>) => {
  const { kooptian } = useAuth()
  const [update] = useMutation<
    InsertInvoiceValuationMutation,
    InsertInvoiceValuationMutationVariables
  >(INSERT_INVOICE_VALUATION)
  return async (valuation: InvoiceValuation) => {
    if (!kooptian) {
      throw new Error("Kooptian somehow was invited to create a invoice without being logged in")
    }
    const kooptianId = kooptian.id
    const id = valuation.id || uuid4()
    const { data, errors } = await update({
      variables: {
        id,
        kooptianId,
        isDefault: valuation.isDefault,
        formula: valuation.formula,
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
  } = useQuery<InitInvoiceValuationsQuery, InitInvoiceValuationsQueryVariables>(
    INIT_INVOICE_VALUATIONS,
    {
      variables: { username: kooptian.username },
      fetchPolicy: "cache-first",
    }
  )
  useEffect(() => {
    if (subscribed) {
      return
    }
    subscribeToMore<
      StreamInvoiceValuationsSubscription,
      StreamInvoiceValuationsSubscriptionVariables
    >({
      document: STREAM_INVOICE_VALUATIONS,
      variables: { username: kooptian.username },
      updateQuery: (previousQueryResult, { subscriptionData }) => {
        if (!subscriptionData.data) {
          return previousQueryResult
        }
        return {
          __typename: "query_root",
          invoice_valuation: subscriptionData.data.invoice_valuation,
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
  const data: InvoiceValuations = {
    valuations:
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
