import { gql } from "@apollo/client"
import { InitChunkableBookingsQuery } from "../../generated/graphql"
import { KtgResult } from "../ktg/ktg"
import { useStream } from "./data-ops"
import { bookingFromKtg } from "./transform/booking-transform"
import Booking from "../../entity/booking"
import Realty from "../../entity/realty"
import Client from "../../entity/client"
import { clientFromKtg } from "./transform/client-transform"
import { realtyFromKtg } from "./transform/realty-transform"
import { be } from "../nulls"

const INIT_CHUNKABLE_BOOKINGS = gql`
  query InitChunkableBookings($username: String!) {
    booking(
      where: {
        duration: { _gte: "'28' days" }
        status: { _nin: ["DECLINED", "BLOCKED", "CLOSED_HOLD"], _nlike: "%CANCEL%" }
        hostfully_booking_order_version: { blob: { _is_null: false } }
        realty_version: { kooptian: { username: { _eq: $username } } }
      }
    ) {
      id
      start_ts
      end_ts
      status
      revenue_cents
      platform

      hostfully_booking_lead_version {
        hostfully_id
        revision
        guest_email
        guest_first_name
        guest_last_name
        notes
      }

      named_fees_blob {
        blob
      }

      realty_version {
        id
        revision
        address
        name
        time_zone_id
        archived
        cleaningFeeCents
        client {
          id
          revision
          email
          first_name
          last_name
          phone_number
          management_rate
        }
      }

      invoice_bookings(
        where: {
          deleted_from_invoice: { _eq: false }
          invoice_version: { deleted: { _eq: false } }
        }
      ) {
        invoice_series_id
        invoice_version {
          name
          invoice_series_id
          id
          revision
        }
      }

      chunked_booking_invoice_series {
        id
        repeat_every
        repeat_unit
        when_first_occurrence
        booking_id
        active
        invoice_series_id
      }
    }
  }
`

const STREAM_CHUNKABLE_BOOKINGS = gql`
  subscription StreamChunkableBookings($username: String!) {
    booking(
      where: {
        duration: { _gte: "'28' days" }
        status: { _nin: ["DECLINED", "BLOCKED", "CLOSED_HOLD"], _nlike: "%CANCEL%" }
        hostfully_booking_order_version: { blob: { _is_null: false } }
        realty_version: { kooptian: { username: { _eq: $username } } }
      }
    ) {
      id
      start_ts
      end_ts
      status
      revenue_cents
      platform

      hostfully_booking_lead_version {
        hostfully_id
        revision
        guest_email
        guest_first_name
        guest_last_name
        notes
      }

      named_fees_blob {
        blob
      }

      realty_version {
        id
        revision
        address
        name
        time_zone_id
        archived
        cleaningFeeCents
        client {
          id
          revision
          email
          first_name
          last_name
          phone_number
          management_rate
        }
      }

      invoice_bookings(
        where: {
          deleted_from_invoice: { _eq: false }
          invoice_version: { deleted: { _eq: false } }
        }
      ) {
        invoice_series_id
        invoice_version {
          name
          invoice_series_id
          id
          revision
          when_to_auto_send
        }
      }

      chunked_booking_invoice_series {
        id
        repeat_every
        repeat_unit
        when_first_occurrence
        booking_id
        active
        invoice_series_id
      }
    }
  }
`

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const INIT_CHUNKY_INVOICES = gql`
  query ChunkyInvoices($username: String!) {
    invoice(
      where: {
        client_version: { kooptian: { username: { _eq: $username } } }
        deleted: { _eq: false }
        invoice_bookings: {
          deleted_from_invoice: { _eq: false }
          booking_version: { duration: { _gt: "28 days" } }
        }
      }
    ) {
      name
      invoice_series_id
      id
      when_to_auto_send
      when_begins_to_exist
      invoice_bookings {
        booking_version {
          id
          revision
          hostfully_booking_lead_version {
            hostfully_id
            revision
            guest_first_name
            guest_last_name
            guest_email
            notes
          }
        }
      }
    }
  }
`

export type BookingRealtyClientSchedule = {
  readonly booking: Booking
  readonly realty: Realty
  readonly client: Client | null
  readonly schedule: NonNullable<
    InitChunkableBookingsQuery["booking"][0]["chunked_booking_invoice_series"]
  > | null
}

export const useChunkableBookingStream = (): KtgResult<readonly BookingRealtyClientSchedule[]> => {
  const reify = (data: InitChunkableBookingsQuery) =>
    data.booking.map((b) => {
      const booking = bookingFromKtg(b)
      const realty = realtyFromKtg(be(b.realty_version, "every booking has a realty"))
      const client = (b.realty_version?.client && clientFromKtg(b.realty_version.client)) || null
      const schedule = b.chunked_booking_invoice_series || null
      return { booking, realty, client, schedule } as BookingRealtyClientSchedule
    })
  return useStream<InitChunkableBookingsQuery, readonly BookingRealtyClientSchedule[]>(
    "fresh_bookings",
    INIT_CHUNKABLE_BOOKINGS,
    STREAM_CHUNKABLE_BOOKINGS,
    { reify }
  )
}
