import { gql } from "@apollo/client"

const STREAM_ALL = gql`
  subscription StreamInvoices($username: String!) {
    invoice(where: { client: { kooptian: { username: { _eq: $username } } } }) {
      archived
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
          cost_cents
          details
          happened_ts
          id
          name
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
