import { gql, useApolloClient, useSubscription } from "@apollo/client"
import { KtgResult } from "../ktg/ktg"
import { useAuth } from "../auth/auth-context"
import { NOT_SIGNED_IN } from "../error/error"
import { CreateInvoiceMutation, StreamInvoicesSubscription } from "../../generated/graphql"
import { be } from "../nulls"
import Kooptian from "../../entity/kooptian"
import { invoiceFromKtg, invoicesFromKtg } from "./transform/invoice-transform"
import Booking from "../../entity/booking"
import BookingValuation from "../../entity/booking-valuation"
import InvoiceComposite from "../../entity/invoice-composite"
import Client from "../../entity/client"
import Arrays from "../arrays"
import JsonSafe from "../json-safe"

Arrays.extend()

const STREAM_ALL = gql`
  subscription StreamInvoices($username: String!) {
    invoice(where: { client: { kooptian: { username: { _eq: $username } } } }) {
      archived
      name
      id
      client {
        email
        first_name
        last_name
        mailing_address
        phone_number
        hostfully_client {
          blob
        }
        id
      }
      invoice_activities {
        activity {
          name
          cost_cents
          details
          happened_ts
          id
          realty {
            address
            id
            name
            time_zone_id
          }
        }
        deleted_from_invoice
      }
      invoice_bookings {
        deleted_from_invoice
        booking {
          id
          end_ts
          start_ts
          realty {
            address
            name
            time_zone_id
            id
          }
          hostfully_booking_lead {
            blob
          }
          hostfully_booking_order {
            blob
          }
        }
        id
        booking_valuation {
          field_names
          id
          named_fee_formulas
          net_income_formula
        }
      }
    }
  }
`

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const CREATE_ONE = gql`
  mutation CreateInvoice($clientId: uuid!, $name: String!) {
    insert_invoice(objects: { client_id: $clientId, name: $name }) {
      returning {
        archived
        name
        id
        client {
          email
          first_name
          last_name
          mailing_address
          phone_number
          hostfully_client {
            blob
          }
          id
        }
        invoice_activities {
          activity {
            name
            cost_cents
            details
            happened_ts
            id
            realty {
              address
              id
              name
              time_zone_id
            }
          }
          deleted_from_invoice
        }
        invoice_bookings {
          deleted_from_invoice
          booking {
            id
            end_ts
            start_ts
            realty {
              address
              name
              time_zone_id
              id
            }
            hostfully_booking_lead {
              blob
            }
            hostfully_booking_order {
              blob
            }
          }
          id
          booking_valuation {
            field_names
            id
            named_fee_formulas
            net_income_formula
          }
        }
      }
    }
  }
`

let cached: KooptianInvoices | undefined

export type BookingBookingValuation = {
  readonly booking: Booking
  readonly valuation: BookingValuation
}

export type KooptianInvoices = {
  readonly kooptian: Kooptian
  readonly invoices: ReadonlyArray<InvoiceComposite>
}

export const useCreateInvoice = (): ((
  name: string,
  client: Client
) => Promise<InvoiceComposite>) => {
  const { ktg } = useAuth()
  return async (name, client) => {
    if (!ktg) {
      throw new Error(
        "Kooptian, having not been fully signed in, was prematurely invited to create invoice"
      )
    }
    console.log(`creating invoice ${name} for client ${client.name}`)
    const { data, errors } = await ktg.mutate<CreateInvoiceMutation>({
      mutation: CREATE_ONE,
      variables: { name, clientId: client.id },
    })
    if (errors && errors.length) {
      errors.forEach((error) => {
        console.error("error creating invoice:", error)
      })
      throw new Error("could not create invoice: " + JsonSafe.stringify(errors))
    }
    const result = data?.insert_invoice?.returning.first()
    if (!result) {
      throw new Error("tried to create invoice but no result was returned")
    }
    return invoiceFromKtg(result)
  }
}

export const useInvoiceStream = (): KtgResult<KooptianInvoices> => {
  if (!process.browser) {
    return { loading: true }
  }
  const { kooptian } = useAuth()
  if (!kooptian) {
    return { loading: false, error: NOT_SIGNED_IN }
  }
  const { data: info, error, loading } = useSubscription<StreamInvoicesSubscription>(STREAM_ALL, {
    variables: { username: kooptian.username },
  })
  if (cached && loading) {
    return { data: cached, loading: false }
  }
  if (error) {
    return { error, loading: false }
  }
  if (loading) {
    return { loading: true }
  }
  const invoices = invoicesFromKtg(be(info).invoice)
  const data = {
    invoices,
    kooptian,
  }
  cached = data
  return { data, loading: false }
}
