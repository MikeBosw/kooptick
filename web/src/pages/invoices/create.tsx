import Layout from "../../component/layout"
import React, { useEffect, useState } from "react"
import WhenReady from "../../component/when-ready"
import { Card, CardContent, CardHeader, Grid, Theme } from "@material-ui/core"
import { makeStyles } from "@material-ui/core/styles"
import EntityView from "../../component/entity-view/entity-view"
import Client from "../../entity/client"
import Booking from "../../entity/booking"
import Activity from "../../entity/activity"
import { KooptianClients, useClientStream } from "../../lib/data/client-ops"
import { getClients } from "../../lib/ktg/ktg-client"
import ClientRenderMeta from "../../component/entity-render/client-render"
import { useCreateInvoice, useInvoiceStream } from "../../lib/data/invoice-ops"
import { useAsyncFn } from "../../lib/react-async"
import { useRouter } from "next/router"
import { getEditRoute } from "../../lib/route/route"

const useStyles = makeStyles((theme: Theme) => ({
  createInvoiceCard: {
    width: "80vw",
  },
  selectClientView: {
    height: "45vh",
    width: "100%",
  },
  selectClientTable: {
    height: "35vh",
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
  const invoices = useInvoiceStream()
  const createInvoice = useCreateInvoice()
  const [client, setClient] = useState<Client>()
  const router = useRouter()
  const name = `Invoice ${(invoices.data?.invoices.length || 0) + 1}`
  const { execute, status, error } = useAsyncFn(async () => {
    if (!client) {
      return
    }
    const invoice = await createInvoice(name, client)
    await router.push(getEditRoute(invoice))
  })
  return (
    <Layout restricted={true}>
      <WhenReady loading={invoices.loading} error={error || undefined}>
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
              <CardHeader title={"Who is the client?"} />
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
                      onSelect={async (client) => {
                        setClient(client)
                        await execute()
                      }}
                      isSelectUnderway={status === "pending"}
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
