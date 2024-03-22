import React, { useState } from "react"
import makeStyles from "@mui/styles/makeStyles"
import Layout from "../../../layout"
import {
  Card,
  CardContent,
  CardHeader,
  Collapse,
  FormControlLabel,
  FormHelperText,
  IconButton,
  Radio,
  RadioGroup,
  Switch,
  Theme,
  Typography,
} from "@mui/material"
import Gh from "../../../grid/gh"
import { Moment } from "moment"
import moment from "moment-timezone"
import Gv from "../../../grid/gv"
import ContainedTextButton from "../../../contained-text-button"
import { useLoadingEffect, useLoadingOverlayEffect } from "../../../../lib/loading/loading-context"
import BookingComposite from "../../../../entity/booking-composite"
import Client from "../../../../entity/client"
import { be } from "../../../../lib/nulls"
import Realty from "../../../../entity/realty"
import { EntityMeta } from "../../../../entity/entity"
import {
  useKooptianPrefs,
  useKooptianTimeZone,
  useUpdateKooptianPrefs,
} from "../../../../lib/data/kooptian-ops"
import { useRouter } from "next/router"
import { useLoadingRouterWithLoadingKey } from "../../../../lib/route/loading-router"
import {
  useCreateInvoiceBatch,
  useInvoices,
  useMaxInvoiceNumber,
} from "../../../../lib/data/invoice-ops"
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
import { useFreshBookingsInRange } from "../../../../lib/data/booking-ops"
import { parseDatesRouteHash } from "../../../../lib/route/dates-from-route"
import {
  SelectInvoiceDateRange,
  SelectInvoiceDateRangeProps,
} from "../../../select-invoice-date-range/select-invoice-date-range"
import { useDefaultBookingValuationStream } from "../../../../lib/data/booking-valuation-ops"
import { DEFAULT_TIME_ZONE } from "../../../../lib/time/time"
import { isCancellation } from "../../../../entity/booking"
import { Help } from "@mui/icons-material"
import Announce from "../../../announce/announce"
import { useDefaultInvoiceCurrency } from "../../../../lib/data/i18n-ops"

const styles = (theme: Theme) => ({
  createInvoicesCard: {
    minHeight: theme.spacing(35),
    width: theme.spacing(60),
  },
  dateRangePickerContainer: {
    width: theme.spacing(60),
  },
  createInvoicesCardContent: {
    minHeight: theme.spacing(20),
  },
  bookingSelectionTableBody: {
    maxHeight: theme.spacing(40),
    overflow: "scroll",
  },
})

const useStyles = makeStyles(styles)

function toInvoice(
  invoiceNumber: number,
  client: Client,
  bookings: readonly BookingComposite[],
  invoiceValuation: InvoiceValuation,
  intendedBookingRange: { start: Moment; end: Moment; timeZone: string },
  realtyId: string | undefined,
  meta: EntityMeta<InvoiceComposite>
): InvoiceComposite {
  return {
    id: uuid4(),
    valuation: invoiceValuation,
    deleted: false,
    archived: false,
    reportable: true,
    date: moment(intendedBookingRange.timeZone).unix() * 1000,
    name: `Invoice ${invoiceNumber}`,
    client,
    bookings,
    emails: [],
    activities: [],
    intendedStartOfBookings: intendedBookingRange.start,
    intendedEndOfBookings: intendedBookingRange.end,
    whenBeginsToExist: null,
    revision: undefined,
    realtyId,
    kind: "invoiceComposite",
    meta,
    invoiceNumber,
  }
}

const PER_PROPERTY_DESC = "A client with more than one property gets more than one invoice."
const PER_CLIENT_DESC = "The client gets all their properties on one invoice, with a breakdown."

const BatchReviewView: React.FunctionComponent<{
  clients: readonly Client[]
  bookingsInRange: ReadonlyMap<Client, readonly BookingComposite[]>
  startDate: Moment
  endDate: Moment
}> = ({ bookingsInRange, startDate: start, endDate: end, clients }) => {
  const classes = useStyles()
  const { data: timeZone } = useKooptianTimeZone(DEFAULT_TIME_ZONE)
  const { data: prefs, loading: loadingPrefs } = useKooptianPrefs()
  const { data: defaultBookingValuation } = useDefaultBookingValuationStream()
  const { data: valuationsData, loading: loadingInvoiceValuations } = useInvoiceValuationStream()
  const { data: maxInvoiceNumber, loading: loadingAllInvoices } = useMaxInvoiceNumber()
  const { data: currency } = useDefaultInvoiceCurrency()

  useLoadingEffect("awaiting-data-for-batch-review", {
    loadingPrefs,
    loadingInvoiceValuations,
    loadingAllInvoices,
    loadingDefaultBookingValuation: !defaultBookingValuation,
    loadingTimeZone: !timeZone,
    loadingCurrency: !currency,
  })
  const [isEmptyAllowed, setIsEmptyAllowed] = useState(false)
  const [showEmptyInvoiceHelp, setShowEmptyInvoiceHelp] = useState(false)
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
    maxInvoiceNumber === undefined ||
    defaultBookingValuation === undefined ||
    valuationsData === undefined ||
    prefs === undefined ||
    timeZone === undefined ||
    currency === undefined
  ) {
    return <span />
  }
  const { valuations: invoiceValuations } = valuationsData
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
  let someClientsHaveNoBookings = false
  clients.forEach((client) => {
    if (clientById.has(client.id)) {
      return
    }
    clientById.set(client.id, client)
    someClientsHaveNoBookings = true
  })
  const realtyById = new Map<string, Realty>()
  Array.from(bookingsInRange.values()).forEach((bookings) => {
    bookings.forEach((booking) => {
      realtyById.set(booking.realty.id, booking.realty)
    })
  })
  const meta = InvoiceCompositeMeta.create()
  const defaultInvoiceValuation = be(invoiceValuations.filter((v) => v.isDefault).first())
  const bookingsSelectedByClientId = new Map<string, BookingComposite[]>()
  bookingsSelected.forEach((booking) => {
    const client = clientByBookingId.get(booking.id)
    if (!client) {
      alerter.alertAdmin(
        "create-batch-page component in strange state",
        `not sure how to interpret this: clientByBookingId has no entry for ${booking.id}`,
        {
          clientByBookingId: Array.from(clientByBookingId.entries()),
          bookingsSelected: Array.from(bookingsSelected.entries()),
        }
      )
      return
    }
    const bookingsInSelection = bookingsSelectedByClientId.get(client.id) || []
    bookingsInSelection.push(booking)
    bookingsSelectedByClientId.set(client.id, bookingsInSelection)
  })
  if (isEmptyAllowed) {
    clients.forEach((client) => {
      if (!bookingsSelectedByClientId.has(client.id)) {
        bookingsSelectedByClientId.set(client.id, [])
      }
    })
  }
  const bookingsSelectedByRealtyId = new Map<string, BookingComposite[]>()
  bookingsSelected.forEach((booking) => {
    const bookingsInSelection = bookingsSelectedByRealtyId.get(booking.realty.id) || []
    bookingsInSelection.push(booking)
    bookingsSelectedByRealtyId.set(booking.realty.id, bookingsInSelection)
  })
  const bookingsSelectedByEntity: ReadonlyArray<[Client, BookingComposite[], string | undefined]> =
    invoicePer === "client"
      ? Array.from(bookingsSelectedByClientId).map(([clientId, bookings]) => [
        be(clientById.get(clientId)),
        bookings,
        undefined,
      ])
      : Array.from(bookingsSelectedByRealtyId.entries()).map(([realtyId, bookings]) => {
        const client = be(clientByBookingId.get(be(bookings.first()).id))
        return [client, bookings, realtyId]
      })
  const invoices = bookingsSelectedByEntity.map(([client, bookings, realtyId], index) => {
    return toInvoice(
      maxInvoiceNumber + index + 1,
      client,
      bookings,
      defaultInvoiceValuation,
      { start, end, timeZone },
      realtyId,
      meta
    )
  })
  const invoiceCount = invoices.length
  const doCreate = () => {
    console.log("will create invoices:", invoices)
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
        <Announce
          open={showEmptyInvoiceHelp}
          onClose={() => setShowEmptyInvoiceHelp(false)}
          title={"What does this do?"}
        >
          <Gv spread>
            <Typography>
              Enable this to create invoices for clients even if they have no bookings.
            </Typography>
            <Typography>You can modify the blank invoices afterwards.</Typography>
          </Gv>
        </Announce>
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
                        disabled={isCreating || didCreate}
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
                        disabled={isCreating || didCreate}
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
              <span />
              <EntitySelect
                meta={BookingCompositeRenderMeta.builder(currency).build()}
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
              <span />
              <Collapse in={invoicePer === "client" && someClientsHaveNoBookings}>
                <Gh>
                  <Switch
                    size="small"
                    checked={isEmptyAllowed}
                    onChange={() => setIsEmptyAllowed(!isEmptyAllowed)}
                    disabled={isCreating || didCreate}
                  />
                  <Typography variant={"body2"}>Allow empty invoices</Typography>
                  <IconButton size={"small"} onClick={() => setShowEmptyInvoiceHelp(true)}>
                    <Help fontSize={"small"} />
                  </IconButton>
                  <div style={{ paddingLeft: "1em" }} />
                </Gh>
              </Collapse>
            </Gv>
          </Gh>
        </Gv>
      </CardContent>
    </Card>
  )
}

const BatchDateRangeView: React.FunctionComponent<SelectInvoiceDateRangeProps> = ({
  startDate,
  endDate,
  ...props
}) => {
  const { data: invoices, loading: invoicesLoading } = useInvoices()
  const { goToRoute } = useLoadingRouterWithLoadingKey("batch-date-range-view to batch-review")
  const onConfirm = () =>
    goToRoute(
      `/invoices/create-batch/review#${startDate?.format("YYYYMMDD")}-${endDate?.format(
        "YYYYMMDD"
      )}`,
      "on-click"
    )
  const { loading: loadingAccordingToProps, ...rest } = props
  const loading = loadingAccordingToProps || invoicesLoading
  return (
    <SelectInvoiceDateRange
      startDate={startDate}
      endDate={endDate}
      onConfirm={onConfirm}
      title={
        loading
          ? "Loading..."
          : invoices?.invoices.length === 0
            ? "Create Your First Invoices"
            : "New Batch of Invoices"
      }
      confirmButtonText={"Review"}
      loading={loading}
      {...rest}
    />
  )
}

const filterBookings = (
  bookingsInRangeAllClients: ReadonlyMap<Client, readonly BookingComposite[]>,
  clientsChosen: readonly Client[],
  includeCancellations: boolean
): ReadonlyMap<Client, readonly BookingComposite[]> => {
  const copy = new Map(bookingsInRangeAllClients)
  const clientIdsChosen = new Set(clientsChosen.map((c) => c.id))
  bookingsInRangeAllClients.forEach((bookings, client) => {
    if (clientsChosen.length > 0 && !clientIdsChosen.has(client.id)) {
      copy.delete(client)
    } else if (client.disabledByVendor) {
      copy.delete(client)
    } else {
      copy.set(
        client,
        bookings.filter((booking) => includeCancellations || !isCancellation(booking))
      )
    }
  })
  return copy
}
const CreateBatchPage: React.FunctionComponent = () => {
  const {
    query: { view },
  } = useRouter()
  const { data: timeZoneMaybe } = useKooptianTimeZone(DEFAULT_TIME_ZONE)
  const timeZone = timeZoneMaybe || DEFAULT_TIME_ZONE
  const hash = useRouteHash()
  const datesFromHash = parseDatesRouteHash(hash, timeZone)
  const isLastDayOfMonth =
    moment.tz(timeZone).subtract(1, "day").month() !== moment.tz(timeZone).month()
  const sensibleStartDate = isLastDayOfMonth
    ? null
    : moment.tz(timeZone).subtract(1, "month").set({ date: 1 }).startOf("day")
  const sensibleEndDate = isLastDayOfMonth
    ? null
    : moment.tz(timeZone).subtract(1, "month").endOf("month").startOf("day")
  const [startDate, setStartDate] = useState<Moment | null>(
    datesFromHash?.from || sensibleStartDate
  )
  const [endDate, setEndDate] = useState<Moment | null>(datesFromHash?.to || sensibleEndDate)
  const [clients, setClients] = useState<readonly Client[]>([])
  const [doIncludeCancellations, setDoIncludeCancellations] = useState(false)
  // since we're creating brand-new invoices, it's ok to use the latest (non-versioned) realty data
  const { loading, data: bookingsInRangeAllClients } = useFreshBookingsInRange(startDate, endDate)
  const bookingsInRange =
    bookingsInRangeAllClients &&
    filterBookings(bookingsInRangeAllClients, clients, doIncludeCancellations)
  useLoadingOverlayEffect("create-invoices-page-batch-range-view-loading", {
    loadingBookings: loading,
  })
  return (
    <Layout restricted={true}>
      {view === "review" && !!startDate && !!endDate ? (
        <BatchReviewView
          clients={clients}
          bookingsInRange={bookingsInRange || new Map()}
          startDate={startDate}
          endDate={endDate}
        />
      ) : (
        <BatchDateRangeView
          startDate={startDate}
          endDate={endDate}
          setStartDate={setStartDate}
          setEndDate={setEndDate}
          bookingsInRange={bookingsInRange || new Map()}
          loading={loading}
          clientState={{ clients, setClients }}
          cancellationState={{
            doIncludeCancellations,
            setDoIncludeCancellations,
          }}
        />
      )}
    </Layout>
  )
}

export default CreateBatchPage
