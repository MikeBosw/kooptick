import React, { useState } from "react"
import { makeStyles } from "@material-ui/core/styles"
import Layout from "../../../layout"
import { Card, CardContent, CardHeader, Theme, Typography } from "@material-ui/core"
import Gh from "../../../grid/gh"
import { DateRangePicker } from "react-dates"
import moment, { Moment } from "moment"
import Gv from "../../../grid/gv"
import ContainedTextButton from "../../../contained-text-button"
import { KooptianRealties, RealtyBookings, useRealtyStream } from "../../../../lib/data/realty-ops"
import { useLoadingEffectFrom } from "../../../../lib/loading/loading-context"
import BookingComposite, {
  BookingCompositeMeta,
  toBookingComposite,
} from "../../../../entity/booking-composite"
import Client from "../../../../entity/client"
import { be, beOrElse } from "../../../../lib/nulls"
import { useValuationStore } from "../../../../lib/data/store/valuation-store-context"
import BookingValuation from "../../../../entity/booking-valuation"
import Booking from "../../../../entity/booking"
import Realty from "../../../../entity/realty"
import { KooptianPrefs } from "../../../../entity/kooptian-prefs"
import { EntityMeta } from "../../../../entity/entity"
import { useKooptianPrefs } from "../../../../lib/data/kooptian-ops"

const styles = (theme: Theme) => ({
  createInvoicesCard: {
    height: theme.spacing() * 35,
    width: theme.spacing() * 60,
  },
  dateRangePickerContainer: {
    width: theme.spacing() * 60,
  },
  createInvoicesCardContent: {
    height: theme.spacing() * 20,
  },
})

const useStyles = makeStyles(styles)

function getInitialStartDate() {
  return (moment().date() < 5 ? moment().subtract(1, "month") : moment()).startOf("month")
}

type ClientRealtyBookings = RealtyBookings & { client: Client }

type ClientRealtyBooking = { client: Client; realty: Realty; booking: Booking }

function getBookingsInRange(
  data: KooptianRealties,
  start: Moment | undefined | null,
  end: Moment | undefined | null,
  toComposite: (crb: ClientRealtyBooking) => BookingComposite
): ReadonlyMap<Client, readonly BookingComposite[]> {
  if (!start || !end) {
    return new Map()
  }
  const nClientRealtyBookings: ClientRealtyBookings[] = data.realties
    .filter((r) => !!r.client)
    .map(({ realty, client, bookings }) => ({
      realty,
      client: be(client),
      bookings: bookings.filter(
        (booking) => booking.startTs >= start.unix() * 1000 && booking.startTs <= end.unix() * 1000
      ),
    }))
    .filter(({ bookings }) => !!bookings.length)
  const result: Map<Client, readonly BookingComposite[]> = new Map()
  nClientRealtyBookings.forEach(({ client, bookings, realty }) => {
    const bookingsInResult = result.get(client) || []
    bookingsInResult.concat(bookings.map((booking) => toComposite({ client, realty, booking })))
    result.set(client, bookingsInResult)
  })
  return result
}

function compositeTransformer(
  valuation: BookingValuation,
  prefs: KooptianPrefs,
  meta: EntityMeta<BookingComposite>
): (crb: ClientRealtyBooking) => BookingComposite {
  return ({ client, realty, booking }) => {
    return toBookingComposite(
      {
        booking,
        valuation,
        realty,
        context: {
          managementRate: beOrElse(client.vendorManagementRate, prefs.clients.managementRate),
          cleaningFeeCents: beOrElse(
            realty.vendorCleaningFeeCents,
            prefs.realties.cleaningFeeCents
          ),
        },
      },
      meta
    )
  }
}

const CreateInvoicesPage: React.FunctionComponent = () => {
  const classes = useStyles()
  const [startDate, setStartDate] = useState<Moment | null>(getInitialStartDate())
  const [endDate, setEndDate] = useState<Moment | null>(null)
  const [focusedInput, setFocusedInput] = useState<"startDate" | "endDate" | null>(null)
  const { data: realtyData, loading: loadingRealties } = useRealtyStream(
    "AN_EXCEPTION_TO_THE_INVOICES_RULE"
  )
  const valuationStore = useValuationStore()
  const { data: valuation, loading: loadingValuation } = valuationStore.getOrCreateBookingDefault()
  const { data: prefs, loading: loadingPrefs } = useKooptianPrefs()
  useLoadingEffectFrom("create-invoices-page-loading", [
    loadingRealties,
    loadingValuation,
    loadingPrefs,
  ])

  if (!realtyData || !valuation || !prefs) {
    return <span />
  }
  const transformer = compositeTransformer(valuation, prefs, BookingCompositeMeta.create())
  const bookingsInRange: ReadonlyMap<Client, readonly BookingComposite[]> = getBookingsInRange(
    realtyData,
    startDate,
    endDate,
    transformer
  )
  const initialVisibleMonth = () => {
    if (focusedInput === "endDate") {
      return endDate || moment().startOf("month")
    } else {
      return startDate || moment().subtract(1, "week").startOf("month")
    }
  }
  const numBookings = bookingsInRange.size
  const selected = startDate && endDate
  return (
    <Layout restricted={true}>
      <Card className={classes.createInvoicesCard}>
        <CardHeader title={"New Invoice Batch"} subheader={"What is the date range?"} />
        <CardContent>
          <Gv>
            <span />
            <Gv spread className={classes.createInvoicesCardContent}>
              <Gh>
                {!selected && <Typography>Select a date range to continue.</Typography>}
                {selected && (
                  <Typography>{`You have ${numBookings} check-in${
                    numBookings === 1 ? "" : "s"
                  } or cancellation${
                    numBookings === 1 ? "" : "s"
                  } in this date range.`}</Typography>
                )}
              </Gh>
              <Gh>
                <div className={classes.dateRangePickerContainer}>
                  <Gh>
                    <DateRangePicker
                      openDirection={"up"}
                      withPortal
                      initialVisibleMonth={initialVisibleMonth}
                      startDate={startDate}
                      endDate={endDate}
                      // start date and end date "ids" are actually labels that help with accessibility
                      startDateId="start_date_of_invoices_to_include"
                      endDateId="end_date_of_invoices_to_include"
                      onDatesChange={({ startDate, endDate }) => {
                        setStartDate(startDate)
                        setEndDate(endDate)
                      }}
                      focusedInput={focusedInput}
                      onFocusChange={(focusedInput) => {
                        setFocusedInput(focusedInput)
                      }}
                      numberOfMonths={1}
                      isOutsideRange={() => false}
                      small
                    />
                  </Gh>
                </div>
              </Gh>
              <Gh>
                <ContainedTextButton color={"secondary"} disabled={!numBookings}>
                  Create Batch
                </ContainedTextButton>
              </Gh>
            </Gv>
          </Gv>
        </CardContent>
      </Card>
    </Layout>
  )
}

export default CreateInvoicesPage
