import Client from "../../../../entity/client"
import React, { Dispatch, SetStateAction, useCallback, useEffect, useState } from "react"
import { Card, CardContent, CardHeader } from "@mui/material"
import makeStyles from "@mui/styles/makeStyles"
import {
  KooptianInvoiceStubs,
  useCreateInvoice,
  useInvoices,
} from "../../../../lib/data/invoice-ops"
import { useRouter } from "next/router"
import { useAlerts } from "../../../../lib/alerts/alerts-context"
import { getEditRoute, Routes, useRouteHash } from "../../../../lib/route/route"
import JsonSafe from "../../../../lib/json-safe"
import Layout from "../../../layout"
import EntityView from "../../../entity-view/entity-view"
import { KooptianClients, useClientStream } from "../../../../lib/data/client-ops"
import { getClients } from "../../../../lib/ktg/ktg-client"
import ClientRenderMeta from "../../../entity-render/client-render"
import Gh from "../../../grid/gh"
import { useLoadingEffect, useLoadingOverlayEffect } from "../../../../lib/loading/loading-context"
import { useInvoiceValuationStream } from "../../../../lib/data/invoice-valuation-ops"
import { useKooptianPrefs } from "../../../../lib/data/kooptian-ops"
import { be } from "../../../../lib/nulls"
import { KtgResultWithData } from "../../../../lib/ktg/ktg"
import { Moment } from "moment"
import { SelectInvoiceDateRange } from "../../../select-invoice-date-range/select-invoice-date-range"
import { useFreshBookingsInRange } from "../../../../lib/data/booking-ops"
import Booking, { isCancellation } from "../../../../entity/booking"
import BookingComposite from "../../../../entity/booking-composite"
import { useDefaultBookingValuationStream } from "../../../../lib/data/booking-valuation-ops"

const useStyles = makeStyles(() => ({
  createInvoiceCard: {
    width: "80vw",
  },
  selectParamsView: {
    height: "62vh",
    width: "100%",
  },
  selectClientTable: {
    height: "57vh",
  },
}))

const getNextInvoiceName = (invoices: KtgResultWithData<KooptianInvoiceStubs>) => {
  const pastInvoiceNames = new Set(invoices.data.invoices.map((i) => i.name))
  let invoiceNum = pastInvoiceNames.size
  do {
    invoiceNum += 1
  } while (pastInvoiceNames.has(`Invoice ${invoiceNum}`))
  return `Invoice ${invoiceNum}`
}

const SelectDatesView: React.FunctionComponent<{
  client: Client | undefined
  startDate: Moment | null
  endDate: Moment | null
  setStartDate: Dispatch<SetStateAction<Moment | null>>
  setEndDate: Dispatch<SetStateAction<Moment | null>>
  createInvoice: (bookings: readonly (Booking | BookingComposite)[]) => void
}> = ({ client, startDate, endDate, setStartDate, setEndDate, createInvoice }) => {
  const classes = useStyles()
  // since we're creating a brand-new invoice, it's ok to use the latest (non-versioned) realty data
  const { loading, data: bookingsInDateRange } = useFreshBookingsInRange(startDate, endDate, client)
  const [doIncludeCancellations, setDoIncludeCancellations] = useState(false)
  const bookingsInRange =
    bookingsInDateRange &&
    (doIncludeCancellations
      ? bookingsInDateRange
      : new Map(
        Array.from(bookingsInDateRange.entries() || []).map(([client, bookings]) => [
          client,
          bookings.filter((booking) => !isCancellation(booking)),
        ])
      ))
  useLoadingOverlayEffect("create-invoices-page-batch-range-view-loading", {
    loadingBookings: loading,
  })
  if (!client || bookingsInRange === undefined) {
    return (
      <Card className={classes.createInvoiceCard}>
        <CardHeader title={"New Invoice"} subheader={""} />
        <CardContent className={classes.selectParamsView}>
          <Gh>Loading...</Gh>
        </CardContent>
      </Card>
    )
  }
  return (
    <SelectInvoiceDateRange
      startDate={startDate}
      endDate={endDate}
      setStartDate={setStartDate}
      setEndDate={setEndDate}
      bookingsInRange={bookingsInRange || new Map()}
      loading={loading}
      onConfirm={() =>
        createInvoice(Array.from(bookingsInRange.values()).reduce((a, b) => a.concat(b), []))
      }
      title={"New Invoice"}
      subtitle={`for ${client.name}`}
      confirmButtonText={"Create"}
      cancellationState={{
        doIncludeCancellations,
        setDoIncludeCancellations,
      }}
    />
  )
}

const SelectClientView: React.FunctionComponent<{
  setClient: (value: Client) => void
  disableClick: boolean
}> = ({ disableClick, setClient }) => {
  const classes = useStyles()
  const useStream = useCallback(() => useClientStream("exclude_disabled"), [])
  return (
    <Card className={classes.createInvoiceCard}>
      <CardHeader title={"New Invoice"} subheader={"Who is the client?"} />
      <CardContent className={classes.selectParamsView}>
        <Gh>
          <EntityView<Client, KooptianClients>
            useStream={useStream}
            getEntities={getClients}
            fields={["firstName", "lastName", "email"]}
            meta={ClientRenderMeta.create()}
            embed={true}
            onRowClick={setClient}
            isRowClickUnderway={disableClick}
            tableProps={{ tableBodyClass: classes.selectClientTable }}
          />
        </Gh>
      </CardContent>
    </Card>
  )
}

const DATES_ROUTE = "dates"

const CreateInvoicePage: React.FunctionComponent = () => {
  const {
    query: { view },
  } = useRouter()
  const clientIdFromHash = useRouteHash()
  const [didSetClientFromHash, setDidSetClientFromHash] = useState(false)
  const invoices = useInvoices("includeDeleted")
  const createInvoice = useCreateInvoice()
  const [client, setClient] = useState<Client>()
  const router = useRouter()
  const { alerter } = useAlerts()
  const [error, setError] = useState<Error>()
  const [loading, setLoading] = useState(false)
  const valuations = useInvoiceValuationStream()
  const prefs = useKooptianPrefs()
  const clients = useClientStream("exclude_disabled")
  const { data: defaultBookingValuation } = useDefaultBookingValuationStream()
  useLoadingEffect("create-invoice-page", {
    invoicesLoading: invoices.loading,
    valuationsLoading: valuations.loading,
    prefsLoading: prefs.loading,
    otherStuffLoading: loading,
  })
  useEffect(() => {
    if (!clientIdFromHash || !clients.data) {
      return
    }
    if (didSetClientFromHash) {
      return
    }
    if (client) {
      return
    }
    setDidSetClientFromHash(true)
    const clientFromHash = clients.data.clients.find((c) => c.id === clientIdFromHash)
    if (!clientFromHash && view === DATES_ROUTE) {
      console.error(
        `was at /invoices/create/dates#${clientIdFromHash} but no client found for id, redirect to client selection view`,
        clientIdFromHash
      )
      Routes.go(router, "/invoices/create", "non-click").then()
    }
    setClient(clientFromHash)
  }, [didSetClientFromHash, clients.data, clientIdFromHash, client])
  const doCreateInvoice = (bookings: readonly (Booking | BookingComposite)[]) => {
    if (
      loading ||
      !valuations.data ||
      !prefs.data ||
      !invoices.data ||
      !client ||
      !defaultBookingValuation ||
      !startDate ||
      !endDate
    ) {
      console.log("cannot create invoice as one or more data are missing:", {
        loading,
        valuations,
        prefs,
        invoices,
        client,
        defaultBookingValuation,
        startDate,
        endDate,
      })
      return
    }
    const direction = prefs.data.invoices.directions.disbursement ? "disbursement" : "chargeback"
    const name = getNextInvoiceName(invoices)
    const invoiceValuation = be(
      valuations.data.valuations.find((v) => v.formula.direction === direction)
    )
    const go = async () => {
      setLoading(true)
      const invoice = await createInvoice(
        name,
        client,
        invoiceValuation,
        defaultBookingValuation,
        { start: startDate, end: endDate },
        bookings
      )
      setTimeout(() => router.replace(getEditRoute(invoice)).then())
    }
    go().then()
  }
  useEffect(() => {
    if (!error) {
      return
    }
    alerter.alertAdmin("failure to create invoice", JsonSafe.stringify(error))
    alerter.tellKooptian("Sorry! That didn't work.\nPlease wait a minute and try again.")
    setError(undefined)
    setClient(undefined)
  }, [error])
  const [startDate, setStartDate] = useState<Moment | null>(null)
  const [endDate, setEndDate] = useState<Moment | null>(null)
  const setClientAndGoToDates = (client: Client | undefined) => {
    setClient(client)
    if (!client) {
      return
    }
    Routes.go(router, `/invoices/create/${DATES_ROUTE}#${client.id}`, "on-click").then()
  }
  return (
    <Layout restricted={true}>
      {view === DATES_ROUTE ? (
        <SelectDatesView
          client={client}
          startDate={startDate}
          endDate={endDate}
          setStartDate={setStartDate}
          setEndDate={setEndDate}
          createInvoice={doCreateInvoice}
        />
      ) : (
        <SelectClientView setClient={setClientAndGoToDates} disableClick={loading} />
      )}
    </Layout>
  )
}
export default CreateInvoicePage
