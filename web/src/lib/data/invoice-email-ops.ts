import { useAuth } from "../auth/auth-context"
import uuid4 from "../uuid4"
import { useMutation } from "@apollo/client"
import {
  InitInvoiceEmailRequestCountQuery,
  InitKubscriptionTiersQuery,
  InsertInvoiceEmailMutation,
  InsertInvoiceEmailMutationVariables,
} from "../../generated/graphql"
import JsonSafe from "../json-safe"
import gql from "graphql-tag"
import InvoiceComposite from "../../entity/invoice-composite"
import { toInvoicePdf } from "../pdf/pdf"
import { KooptianPrefs } from "../../entity/kooptian-prefs"
import { NamedKtgResult } from "../ktg/ktg"
import { KubscriptionPlans, plansFromKtg } from "./transform/kubscription-transform"
import { useStream } from "./data-ops"

const INIT_EMAIL_REQUEST_COUNT = gql`
  query InitInvoiceEmailRequestCount($username: String!) {
    invoice_email_aggregate(
      where: {
        when_requested: { _is_null: false }
        invoice: { client_version: { kooptian: { username: { _eq: $username } } } }
      }
    ) {
      aggregate {
        count
      }
    }
  }
`

const STREAM_EMAIL_REQUEST_COUNT = gql`
  subscription StreamInvoiceEmailRequestCount($username: String!) {
    invoice_email_aggregate(
      where: {
        when_requested: { _is_null: false }
        invoice: { client_version: { kooptian: { username: { _eq: $username } } } }
      }
    ) {
      aggregate {
        count
      }
    }
  }
`

const INSERT_INVOICE_EMAIL_REQUEST = gql`
  mutation InsertInvoiceEmail(
    $id: uuid!
    $batchId: uuid!
    $invoiceId: uuid!
    $invoiceRevision: Int!
    $pdfSpec: jsonb!
  ) {
    insert_invoice_email_one(
      object: {
        id: $id
        batch_id: $batchId
        invoice_id: $invoiceId
        invoice_revision: $invoiceRevision
        pdf_spec: $pdfSpec
      }
    ) {
      id
      when_requested
      when_acked
      when_failed
      when_succeeded
      rejection_remark
      error_remark
      invoice_revision
    }
  }
`

export const useCreateInvoiceEmail = (): ((
  invoice: InvoiceComposite,
  prefs: KooptianPrefs
) => Promise<void>) => {
  const { kooptian } = useAuth()
  if (!kooptian) {
    return () => {
      throw new Error("not signed in")
    }
  }
  const id = uuid4()
  const batchId = uuid4()
  const [update] = useMutation<InsertInvoiceEmailMutation, InsertInvoiceEmailMutationVariables>(
    INSERT_INVOICE_EMAIL_REQUEST
  )
  const kooptianId = kooptian.id
  return async (invoice, prefs) => {
    if (!invoice.revision) {
      throw new Error("invoice must have a revision to be emailed")
    }
    const logo = prefs.invoices.logo
    const variables = {
      kooptianId,
      id,
      batchId,
      pdfSpec: toInvoicePdf(kooptian, invoice, logo),
      invoiceId: invoice.id,
      invoiceRevision: invoice.revision,
    }
    console.log("insert_invoice_email variables:", variables)
    const { errors } = await update({
      variables: variables,
      optimisticResponse: {
        __typename: "mutation_root",
        insert_invoice_email_one: {
          id,
          when_requested: new Date().toISOString(),
          invoice_revision: invoice.revision,
        },
      },
    })
    if (errors) {
      throw new Error(`error starting refresh: ${JsonSafe.stringify(errors)}`)
    }
  }
}

export const useInvoiceEmailRequestCount = (): NamedKtgResult<number> => {
  return useStream<InitInvoiceEmailRequestCountQuery, number>(
    "invoice email request count",
    INIT_EMAIL_REQUEST_COUNT,
    STREAM_EMAIL_REQUEST_COUNT,
    (data) => {
      return data.invoice_email_aggregate.aggregate?.count || -1
    }
  )
}
