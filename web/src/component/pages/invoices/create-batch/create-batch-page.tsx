import React, { Dispatch, SetStateAction, useState } from "react"
import { makeStyles } from "@material-ui/core/styles"
import Layout from "../../../layout"
import {
  Card,
  CardContent,
  CardHeader,
  FormControlLabel,
  FormHelperText,
  Radio,
  RadioGroup,
  Theme,
  Typography,
} from "@material-ui/core"
import Gh from "../../../grid/gh"
import { DateRangePicker } from "react-dates"
import moment, { Moment } from "moment"
import Gv from "../../../grid/gv"
import ContainedTextButton from "../../../contained-text-button"
import { KooptianRealties, RealtyBookings } from "../../../../lib/data/realty-ops"
import { useLoadingEffect, useLoadingOverlayEffect } from "../../../../lib/loading/loading-context"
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
import { useKooptianPrefs, useUpdateKooptianPrefs } from "../../../../lib/data/kooptian-ops"
import { useRouter } from "next/router"
import { useLoadingRouterWithLoadingKey } from "../../../../lib/route/loading-router"
import { useCreateInvoiceBatch, useInvoices } from "../../../../lib/data/invoice-ops"
import InvoiceComposite, { InvoiceCompositeMeta } from "../../../../entity/invoice-composite"
import { InvoiceValuation } from "../../../../entity/invoice-valuation"
import { useInvoiceValuationStream } from "../../../../lib/data/invoice-valuation-ops"
import uuid4 from "../../../../lib/uuid4"
import { AlertError } from "../../../../lib/alerts/alerts"
import { toSentenceCase } from "../../../../lib/text/text"
import { useAlerts } from "../../../../lib/alerts/alerts-context"
import EntitySelect from "../../../entity-view/entity-select"
import BookingCompositeRenderMeta from "../../../entity-render/booking-composite-render"
import { useRouteHash } from "../../../../lib/route/route"
import { useFreshBookingStream } from "../../../../lib/data/booking-ops"

const styles = (theme: Theme) => ({
  createInvoicesCard: {
    minHeight: theme.spacing() * 35,
    width: theme.spacing() * 60,
  },
  dateRangePickerContainer: {
    width: theme.spacing() * 60,
  },
  createInvoicesCardContent: {
    minHeight: theme.spacing() * 20,
  },
  bookingSelectionTableBody: {
    maxHeight: theme.spacing() * 40,
    overflow: "scroll",
  },
})

const useStyles = makeStyles(styles)

type ClientRealtyBookings = RealtyBookings & { client: Client }

type ClientRealtyBooking = { client: Client; realty: Realty; booking: Booking }

const getBookingsInRange = (
  data: KooptianRealties,
  start: Moment | undefined | null,
  end: Moment | undefined | null,
  toComposite: (crb: ClientRealtyBooking) => BookingComposite
): ReadonlyMap<Client, readonly BookingComposite[]> => {
  if (!start || !end) {
    return new Map()
  }
  const nClientRealtyBookings: ClientRealtyBookings[] = data.realties
    .filter((r) => !!r.client)
    .filter((r) => !r.realty.archived)
    .map(({ realty, client, bookings }) => ({
      realty,
      client: be(client),
      bookings: bookings.filter(
        (booking) => booking.startTs >= start.unix() * 1000 && booking.startTs <= end.unix() * 1000
      ),
    }))
    .filter(({ bookings }) => !!bookings.length)
  const result = new Map<Client, readonly BookingComposite[]>()
  nClientRealtyBookings
    .filter(({ bookings }) => bookings.length)
    .forEach(({ client, bookings, realty }) => {
      const bookingsInResult = result.get(client) || []
      const bookingsToAppend = bookings.map((booking) => toComposite({ client, realty, booking }))
      result.set(client, bookingsInResult.concat(bookingsToAppend))
    })
  console.log(
    `${Array.from(result.values())
      .map((r) => r.length)
      .reduce((l1, l2) => l1 + l2, 0)}/${Array.from(data.realties.values())
      .map((r) => r.bookings.length)
      .reduce((a, b) => a + b, 0)} bookings in range`
  )
  return result
}

const getBookingTransform = (
  valuation: BookingValuation,
  prefs: KooptianPrefs,
  meta: EntityMeta<BookingComposite>
): ((crb: ClientRealtyBooking) => BookingComposite) => ({ client, realty, booking }) => {
  return toBookingComposite(
    {
      booking,
      valuation,
      realty,
      context: {
        managementRate: beOrElse(client.vendorManagementRate, prefs.clients.managementRate),
        cleaningFeeCents: beOrElse(realty.vendorCleaningFeeCents, prefs.realties.cleaningFeeCents),
      },
    },
    meta
  )
}

function toInvoice(
  name: string,
  client: Client,
  bookings: readonly BookingComposite[],
  invoiceValuation: InvoiceValuation,
  meta: EntityMeta<InvoiceComposite>
): InvoiceComposite {
  return {
    id: uuid4(),
    valuation: invoiceValuation,
    deleted: false,
    archived: false,
    date: moment().unix() * 1000,
    name,
    client,
    bookings,
    emails: [],
    activities: [],
    revision: undefined,
    kind: "invoiceComposite",
    meta,
  }
}

const PER_PROPERTY_DESC = "A client with more than one property gets more than one invoice."
const PER_CLIENT_DESC = "The client gets all their properties on one invoice, with a breakdown."
const BatchReviewView: React.FunctionComponent<{
  bookingsInRange: ReadonlyMap<Client, readonly BookingComposite[]>
}> = ({ bookingsInRange }) => {
  const classes = useStyles()
  const { data: prefs, loading: loadingPrefs } = useKooptianPrefs()
  const valuationStore = useValuationStore()
  const {
    data: defaultBookingValuation,
    loading: loadingDefaultBookingValuation,
  } = valuationStore.getOrCreateBookingDefault()
  const { data: valuationsData, loading: loadingInvoiceValuations } = useInvoiceValuationStream()
  const { data: invoiceData, loading: loadingAllInvoices } = useInvoices("includeDeleted")
  useLoadingEffect("awaiting-data-for-batch-review", {
    loadingPrefs,
    loadingInvoiceValuations,
    loadingAllInvoices,
    loadingDefaultBookingValuation,
  })
  const createInvoiceBatch = useCreateInvoiceBatch()
  const [isCreating, setIsCreating] = useState(false)
  const [didCreate, setDidCreate] = useState(false)
  const { goToRoute } = useLoadingRouterWithLoadingKey("from-create-batch-to-invoices-view")
  useLoadingOverlayEffect("creating-multiple-invoices", { isCreating })
  const { alerter } = useAlerts()
  const bookingsInRangeAsArray = Array.from(bookingsInRange)
    .map(([, bookings]) => bookings)
    .reduce((a, b) => a.concat(b), [])
  const [bookingsSelected, setBookingsSelected] = useState(bookingsInRangeAsArray)
  const [invoicePer, setInvoicePer] = useState<"client" | "realty">(
    prefs?.invoices.batchCreation?.per || "client"
  )
  const updatePrefs = useUpdateKooptianPrefs()

  if (
    invoiceData === undefined ||
    defaultBookingValuation === undefined ||
    valuationsData === undefined ||
    prefs === undefined
  ) {
    return <span />
  }
  const { valuations: invoiceValuations } = valuationsData
  const nextInvoiceNum = invoiceData.invoices.length + 1
  const pastInvoiceNames = new Set(invoiceData.invoices.map((i) => i.name))
  const setCreationMode = (mode: "client" | "realty") => {
    if (invoicePer === mode) {
      return
    }
    setInvoicePer(mode)
    updatePrefs({ ...prefs, invoices: { ...prefs.invoices, batchCreation: { per: mode } } })
      .then(() => {
        console.log("saved Kooptian's pref for invoice batch creation per", mode)
      })
      .catch((e) => {
        console.error("failed to save Kooptian's pref for invoice batch creation per", mode, e)
      })
    // and then change how we compute invoices
  }
  const clientByBookingId = new Map(
    Array.from(bookingsInRange)
      .map(([client, bookings]) =>
        bookings.map((booking) => [booking.id, client] as [string, Client])
      )
      .reduce((a, b) => a.concat(b), [])
  )
  const clientById = new Map<string, Client>()
  Array.from(bookingsInRange.keys()).forEach((client) => {
    clientById.set(client.id, client)
  })
  const realtyById = new Map<string, Realty>()
  Array.from(bookingsInRange.values()).forEach((bookings) => {
    bookings.forEach((booking) => {
      realtyById.set(booking.realty.id, booking.realty)
    })
  })
  const meta = InvoiceCompositeMeta.create()
  const defaultInvoiceValuation = be(invoiceValuations.filter((v) => v.isDefault).first())
  let invoiceNum = nextInvoiceNum
  const bookingsSelectedByClientId = new Map<string, BookingComposite[]>()
  bookingsSelected.forEach((booking) => {
    const client = be(clientByBookingId.get(booking.id))
    const bookingsInSelection = bookingsSelectedByClientId.get(client.id) || []
    bookingsInSelection.push(booking)
    bookingsSelectedByClientId.set(client.id, bookingsInSelection)
  })
  const bookingsSelectedByRealtyId = new Map<string, BookingComposite[]>()
  bookingsSelected.forEach((booking) => {
    const bookingsInSelection = bookingsSelectedByRealtyId.get(booking.realty.id) || []
    bookingsInSelection.push(booking)
    bookingsSelectedByRealtyId.set(booking.realty.id, bookingsInSelection)
  })
  const bookingsSelectedByEntity: ReadonlyArray<[Client, BookingComposite[]]> =
    invoicePer === "client"
      ? Array.from(bookingsSelectedByClientId).map(([clientId, bookings]) => [
        be(clientById.get(clientId)),
        bookings,
      ])
      : Array.from(bookingsSelectedByRealtyId.values()).map((bookings) => {
        const client = be(clientByBookingId.get(be(bookings.first()).id))
        return [client, bookings]
      })
  const invoices = bookingsSelectedByEntity.map(([client, bookings]) => {
    do {
      invoiceNum += 1
    } while (pastInvoiceNames.has(`Invoice ${invoiceNum}`))
    return toInvoice(`Invoice ${invoiceNum}`, client, bookings, defaultInvoiceValuation, meta)
  })
  const invoiceCount = invoices.length
  const doCreate = () => {
    console.log("would create invoices:", invoices)
    setIsCreating(true)
    createInvoiceBatch(invoices, defaultInvoiceValuation, defaultBookingValuation)
      .then(() => {
        setDidCreate(true)
      })
      .catch((e) => {
        console.error("failed to create invoice batch:", e)
        alerter.tellKooptian(
          e instanceof AlertError
            ? toSentenceCase(e.message)
            : "Oh no! An error occurred.\nPlease try again in a minute."
        )
      })
      .finally(() => setIsCreating(false))
  }
  const invoiceBasisPhrase =
    invoicePer === "client"
      ? `client${invoiceCount === 1 ? "" : "s"}`
      : `${invoiceCount === 1 ? "property" : "properties"}`
  return (
    <Card className={classes.createInvoicesCard}>
      <CardHeader title={"New Invoice Batch"} />
      <CardContent>
        <Gv>
          <span />
          <Gh>
            <Gv spread>
              <Gh>
                <RadioGroup>
                  <FormControlLabel
                    control={
                      <Radio
                        title={PER_CLIENT_DESC}
                        onClick={() => setCreationMode("client")}
                        checked={invoicePer === "client"}
                      />
                    }
                    label="One invoice per client"
                  />
                  <FormControlLabel
                    control={
                      <Radio
                        title={PER_PROPERTY_DESC}
                        onClick={() => setCreationMode("realty")}
                        checked={invoicePer === "realty"}
                      />
                    }
                    label="One invoice per property"
                  />
                  <FormHelperText>
                    {invoicePer === "client" ? PER_CLIENT_DESC : PER_PROPERTY_DESC}
                  </FormHelperText>
                  <FormHelperText style={{ visibility: "hidden" }}>
                    {PER_CLIENT_DESC}
                  </FormHelperText>
                </RadioGroup>
              </Gh>
              <EntitySelect
                meta={BookingCompositeRenderMeta.builder().build()}
                fields={["range", "realty"]}
                entities={bookingsInRangeAsArray}
                selectionState={[bookingsSelected, setBookingsSelected]}
                isSaving={false}
                obscured={false}
                tableProps={{
                  tableBodyClass: classes.bookingSelectionTableBody,
                }}
              />
              <Gh>
                {!isCreating &&
                  !didCreate &&
                  invoiceCount &&
                  `${invoiceCount === 1 ? "A n" : "N"}ew invoice${
                    invoiceCount === 1 ? "" : "s"
                  } will be created for ${invoiceCount} ${invoiceBasisPhrase}.`}
                {!isCreating && !didCreate && !invoiceCount && "No bookings selected."}
                {isCreating && `Creating ${invoiceCount} invoices...`}
                {didCreate && `Created ${invoiceCount} invoices.`}
              </Gh>
              <span />
              <Gh>
                <ContainedTextButton
                  color={didCreate ? "primary" : "secondary"}
                  disabled={isCreating || (!didCreate && !invoiceCount)}
                  onClick={didCreate ? () => goToRoute("/invoices#view", "on-click") : doCreate}
                >
                  {didCreate ? "Continue" : "Create"}
                </ContainedTextButton>
              </Gh>
            </Gv>
          </Gh>
        </Gv>
      </CardContent>
    </Card>
  )
}

const BatchDateRangeView: React.FunctionComponent<{
  startDate: Moment | null
  endDate: Moment | null
  setStartDate: Dispatch<SetStateAction<Moment | null>>
  setEndDate: Dispatch<SetStateAction<Moment | null>>
  bookingsInRange: ReadonlyMap<Client, readonly BookingComposite[]>
  loading: boolean
}> = ({ startDate, endDate, setStartDate, setEndDate, bookingsInRange, loading }) => {
  const classes = useStyles()
  const [focusedInput, setFocusedInput] = useState<"startDate" | "endDate" | null>(null)
  const { goToRoute } = useLoadingRouterWithLoadingKey("batch-date-range-view to batch-review")
  const initialVisibleMonth = () => {
    if (focusedInput === "endDate") {
      return endDate || moment().startOf("month")
    } else {
      return startDate || moment().subtract(1, "week").startOf("month")
    }
  }
  const numBookings = Array.from(bookingsInRange)
    .map(([, b]) => b.length)
    .reduce((a, b) => a + b, 0)
  const selected = startDate && endDate

  return (
    <Card className={classes.createInvoicesCard}>
      <CardHeader title={"New Invoice Batch"} />
      <CardContent>
        <Gv>
          <span />
          <Gv spread className={classes.createInvoicesCardContent}>
            <Gh>
              {!selected && (
                <Typography>
                  {loading ? "Loading bookings..." : "Select a date range to continue."}
                </Typography>
              )}
              {selected && (
                <Typography>{`You have ${numBookings} check-in${
                  numBookings === 1 ? "" : "s"
                } or cancellation${numBookings === 1 ? "" : "s"} in this date range.`}</Typography>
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
                    disabled={loading}
                  />
                </Gh>
              </div>
            </Gh>
            <Gh>
              <ContainedTextButton
                onClick={() =>
                  goToRoute(
                    `/invoices/create-batch/review#${startDate?.format(
                      "YYYYMMDD"
                    )}-${endDate?.format("YYYYMMDD")}`,
                    "on-click"
                  )
                }
                color={"secondary"}
                disabled={loading}
              >
                Review
              </ContainedTextButton>
            </Gh>
          </Gv>
        </Gv>
      </CardContent>
    </Card>
  )
}

const parseDates = (text: string): { from: Moment; to: Moment } | undefined => {
  const re = /([0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9])-([0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9])/
  const match = text.match(re)
  if (!match) {
    return undefined
  }
  const [start, end] = [match[1], match[2]]
  if (start > end) {
    return undefined
  }
  return { from: moment(start, "YYYYMMDD"), to: moment(end, "YYYYMMDD") }
}

const CreateBatchPage: React.FunctionComponent = () => {
  const {
    query: { view },
  } = useRouter()
  const hash = useRouteHash()
  const datesFromHash = parseDates(hash)
  const [startDate, setStartDate] = useState<Moment | null>(datesFromHash?.from || null)
  const [endDate, setEndDate] = useState<Moment | null>(datesFromHash?.to || null)
  // since we're creating brand new invoices, it's ok to use the latest (non-versioned) realty data
  const realties = useFreshBookingStream()
  const valuationStore = useValuationStore()
  const valuation = valuationStore.getOrCreateBookingDefault()
  const prefs = useKooptianPrefs()
  useLoadingOverlayEffect("create-invoices-page-batch-range-view-loading", {
    realties: realties.loading,
    valuation: valuation.loading,
    prefs: prefs.loading,
  })
  let bookingsInRange: ReadonlyMap<Client, readonly BookingComposite[]>
  const loading = !realties.data || !valuation.data || !prefs.data
  if (loading) {
    bookingsInRange = new Map()
  } else {
    const transformer = getBookingTransform(
      valuation.data,
      prefs.data,
      BookingCompositeMeta.create()
    )
    bookingsInRange = getBookingsInRange(realties.data, startDate, endDate, transformer)
  }
  return (
    <Layout restricted={true}>
      {view === "review" ? (
        <BatchReviewView bookingsInRange={bookingsInRange} />
      ) : (
        <BatchDateRangeView
          startDate={startDate}
          endDate={endDate}
          setStartDate={setStartDate}
          setEndDate={setEndDate}
          bookingsInRange={bookingsInRange}
          loading={loading}
        />
      )}
    </Layout>
  )
}

export default CreateBatchPage
