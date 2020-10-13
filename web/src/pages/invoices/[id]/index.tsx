import React from "react"
import { useRouter } from "next/router"
import Layout from "../../../component/layout"
import { makeStyles } from "@material-ui/core/styles"
import { Card, CardContent, CardHeader, Grid, Theme } from "@material-ui/core"
import Client from "../../../entity/client"
import Booking from "../../../entity/booking"
import Activity from "../../../entity/activity"
import EntityViewSingle from "../../../component/entity-view/entity-view-single"
import InvoiceComposite from "../../../entity/invoice-composite"
import { KooptianInvoices, useInvoiceStream } from "../../../lib/data/invoice-ops"
import InvoiceCompositeRenderMeta from "../../../component/entity-render/invoice-composite-render"

const useStyles = makeStyles((theme: Theme) => ({}))

type InvoiceCompositeDraft = {
  client: Client
  bookings?: Booking[]
  activities?: Activity[]
}

const SelectBookings: React.FunctionComponent<{
  updateInvoice: (transform: (invoice: InvoiceCompositeDraft) => InvoiceCompositeDraft) => void
}> = ({ updateInvoice }) => {
  const classes = useStyles()
  return (
    <Card>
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
    <Card>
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

const InvoicePage: React.FunctionComponent = () => {
  const router = useRouter()
  const { id } = router.query
  return (
    <Layout restricted={true}>
      <div>
        <EntityViewSingle<InvoiceComposite, KooptianInvoices>
          useStream={useInvoiceStream}
          getEntity={(data) =>
            data?.invoices.find((i) => i.id === id) || InvoiceCompositeRenderMeta
          }
          fields={["name", "client"]}
          meta={InvoiceCompositeRenderMeta}
          upsert={(i) => {
            console.log("pretending to upsert invoice:", i)
            return { data: i, loading: false }
          }}
        />
      </div>
    </Layout>
  )
}

export default InvoicePage
