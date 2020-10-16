import Client from "../../../../entity/client"
import Booking from "../../../../entity/booking"
import Activity from "../../../../entity/activity"
import React, { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, Grid, Theme } from "@material-ui/core"
import { makeStyles } from "@material-ui/core/styles"
import { useAuth } from "../../../../lib/auth/auth-context"
import { useCreateInvoice, useInvoiceStream } from "../../../../lib/data/invoice-ops"
import { useRouter } from "next/router"
import { useAlerts } from "../../../../lib/alerts/alerts-context"
import InvoiceComposite from "../../../../entity/invoice-composite"
import { getEditRoute } from "../../../../lib/route/route"
import JsonSafe from "../../../../lib/json-safe"
import Layout from "../../../layout"
import WhenReady from "../../../when-ready"
import EntityView from "../../../entity-view/entity-view"
import { KooptianClients, useClientStream } from "../../../../lib/data/client-ops"
import { getClients } from "../../../../lib/ktg/ktg-client"
import ClientRenderMeta from "../../../entity-render/client-render"

const useStyles = makeStyles((theme: Theme) => ({
  createInvoiceCard: {
    width: "80vw",
  },
  selectClientView: {
    height: "65vh",
    width: "100%",
  },
  selectClientTable: {
    height: "57vh",
    width: "40vw",
  },
}))
type InvoiceCompositeDraft = {
  client?: Client
  bookings?: Booking[]
  activities?: Activity[]
}
const SelectBookings: React.FunctionComponent<{
  updateInvoice: (transform: (invoice: InvoiceCompositeDraft) => InvoiceCompositeDraft) => void
}> = ({ updateInvoice }) => {
  const classes = useStyles()
  return (
    <Card className={classes.createInvoiceCard}>
      <CardHeader title={"Select Bookings"} />
      <CardContent>
        <Grid
          container
          direction={"column"}
          justify={"center"}
          alignContent={"center"}
          alignItems={"center"}
          spacing={1}
        >
          ...bookings go here...
        </Grid>
      </CardContent>
    </Card>
  )
}
const SelectActivities: React.FunctionComponent<{
  updateInvoice: (transform: (invoice: InvoiceCompositeDraft) => InvoiceCompositeDraft) => void
}> = ({ updateInvoice }) => {
  const classes = useStyles()
  return (
    <Card className={classes.createInvoiceCard}>
      <CardHeader title={"Select Activities"} />
      <CardContent>
        <Grid
          container
          direction={"column"}
          justify={"center"}
          alignContent={"center"}
          alignItems={"center"}
          spacing={1}
        >
          ...activities go here...
        </Grid>
      </CardContent>
    </Card>
  )
}
const CreateInvoicePage: React.FunctionComponent = () => {
  const classes = useStyles()
  const { kooptian } = useAuth()
  const invoices = useInvoiceStream()
  const createInvoice = useCreateInvoice()
  const [client, setClient] = useState<Client>()
  const router = useRouter()
  const { alerter } = useAlerts()
  const [error, setError] = useState<Error>()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<InvoiceComposite>()
  useEffect(() => {
    if (result || !client || invoices.error || invoices.loading || !invoices.data) {
      return
    }
    const name = `Invoice ${(invoices.data.invoices.length || 0) + 1}`
    createInvoice(name, client)
      .then((v) => {
        setResult(v)
        router.push(getEditRoute(v)).then()
      })
      .catch((e) => setError(e))
      .finally(() => setLoading(false))
  }, [result, client, invoices.loading, invoices.error])
  useEffect(() => {
    if (!error) {
      return
    }
    alerter.tellAdmin("failure to create invoice", JsonSafe.stringify(error), kooptian || null)
    alerter.tellKooptian("Sorry! That didn't work. Please wait a minute and try again.")
    setError(undefined)
    setResult(undefined)
    setClient(undefined)
  }, [error])

  return (
    <Layout restricted={true}>
      <WhenReady loading={invoices.loading} error={invoices.error}>
        <Grid
          container
          direction={"column"}
          justify={"center"}
          alignContent={"flex-start"}
          alignItems={"flex-start"}
          spacing={2}
        >
          <Grid item>
            <Card className={classes.createInvoiceCard}>
              <CardHeader title={"Who is the client?"} subheader={"Creating an invoice."} />
              <CardContent className={classes.selectClientView}>
                <Grid
                  container
                  direction={"column"}
                  alignContent={"stretch"}
                  alignItems={"stretch"}
                  spacing={1}
                >
                  <Grid item>
                    <EntityView<Client, KooptianClients>
                      useStream={useClientStream}
                      getEntities={getClients}
                      fields={["firstName", "lastName"]}
                      meta={ClientRenderMeta}
                      embed={true}
                      tableBodyClass={classes.selectClientTable}
                      onSelect={setClient}
                      isSelectUnderway={loading}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </WhenReady>
    </Layout>
  )
}
export default CreateInvoicePage
