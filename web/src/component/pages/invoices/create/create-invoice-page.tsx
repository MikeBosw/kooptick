import Client from "../../../../entity/client"
import React, { useEffect, useState } from "react"
import { Card, CardContent, CardHeader } from "@material-ui/core"
import { makeStyles } from "@material-ui/core/styles"
import { useCreateInvoice, useInvoices } from "../../../../lib/data/invoice-ops"
import { useRouter } from "next/router"
import { useAlerts } from "../../../../lib/alerts/alerts-context"
import InvoiceComposite from "../../../../entity/invoice-composite"
import { getEditRoute } from "../../../../lib/route/route"
import JsonSafe from "../../../../lib/json-safe"
import Layout from "../../../layout"
import EntityView from "../../../entity-view/entity-view"
import {
  KooptianClients,
  useClientStream,
  useCreateClientBookingValuation,
} from "../../../../lib/data/client-ops"
import { getClients } from "../../../../lib/ktg/ktg-client"
import ClientRenderMeta from "../../../entity-render/client-render"
import Gh from "../../../grid/gh"
import { useLoadingEffect } from "../../../../lib/loading/loading-context"
import { useInvoiceValuationStream } from "../../../../lib/data/invoice-valuation-ops"
import { useKooptianPrefs } from "../../../../lib/data/kooptian-ops"
import { be } from "../../../../lib/nulls"
import { useValuationStore } from "../../../../lib/data/store/valuation-store-context"
import BookingValuation from "../../../../entity/booking-valuation"
import { createDefaultClientBookingValuation } from "../../../../lib/invoice/client-computation"

const useStyles = makeStyles(() => ({
  createInvoiceCard: {
    width: "80vw",
  },
  selectClientView: {
    height: "62vh",
    width: "100%",
  },
  selectClientTable: {
    height: "57vh",
  },
}))

const CreateInvoicePage: React.FunctionComponent = () => {
  const classes = useStyles()
  const invoices = useInvoices()
  const createInvoice = useCreateInvoice()
  const [client, setClient] = useState<Client>()
  const router = useRouter()
  const { alerter } = useAlerts()
  const [error, setError] = useState<Error>()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<InvoiceComposite>()
  const valuations = useInvoiceValuationStream()
  const prefs = useKooptianPrefs()
  const clients = useClientStream()
  const valuationStore = useValuationStore()
  const { data: defaultBookingValuation } = valuationStore.getOrCreateBookingDefault()
  const createClientBookingValuation = useCreateClientBookingValuation()
  useLoadingEffect("create-invoice-page", invoices.loading || valuations.loading || prefs.loading, [
    invoices.loading,
    valuations.loading,
    prefs.loading,
  ])
  useEffect(() => {
    if (
      result ||
      !client ||
      !clients.data ||
      !invoices.data ||
      !valuations.data ||
      !prefs.data ||
      !defaultBookingValuation
    ) {
      return
    }
    const direction = prefs.data.invoices.directions.disbursement ? "disbursement" : "chargeback"
    const name = `Invoice ${(invoices.data.invoices.length || 0) + 1}`
    const invoiceValuation = be(
      valuations.data.valuations.find((v) => v.formula.direction === direction)
    )
    const clientBookingValuation = be(clients.data).bookingValuationByClientId.get(client.id)
    console.log("client's current default booking valuation:", clientBookingValuation)
    const doCreate = async () => {
      let bookingValuation: BookingValuation
      if (clientBookingValuation) {
        bookingValuation = clientBookingValuation
      } else {
        bookingValuation = await createClientBookingValuation(
          client,
          createDefaultClientBookingValuation(client, defaultBookingValuation)
        )
      }
      const invoice = await createInvoice(name, client, invoiceValuation, bookingValuation)
      setResult(invoice)
      setTimeout(() => router.replace(getEditRoute(invoice)).then())
    }
    // make this async, chain to the createClientBookingValuation above
    doCreate()
      .catch((e) => setError(e))
      .finally(() => setLoading(false))
  }, [result, client, invoices.loading, valuations.loading, prefs.loading])
  useEffect(() => {
    if (!error) {
      return
    }
    alerter.tellAdmin("failure to create invoice", JsonSafe.stringify(error))
    alerter.tellKooptian("Sorry! That didn't work.\nPlease wait a minute and try again.")
    setError(undefined)
    setResult(undefined)
    setClient(undefined)
  }, [error])

  return (
    <Layout restricted={true}>
      <Card className={classes.createInvoiceCard}>
        <CardHeader title={"New Invoice"} subheader={"Who is the client?"} />
        <CardContent className={classes.selectClientView}>
          <Gh>
            <EntityView<Client, KooptianClients>
              useStream={useClientStream}
              getEntities={getClients}
              fields={["firstName", "lastName", "email"]}
              meta={ClientRenderMeta.create()}
              embed={true}
              onRowClick={setClient}
              isRowClickUnderway={loading}
              tableProps={{ tableBodyClass: classes.selectClientTable }}
            />
          </Gh>
        </CardContent>
      </Card>
    </Layout>
  )
}
export default CreateInvoicePage
