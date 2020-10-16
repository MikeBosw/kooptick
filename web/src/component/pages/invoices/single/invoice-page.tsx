import React from "react"
import {
  Card,
  CardContent,
  CardHeader,
  Grid,
  IconButton,
  Theme,
  Typography,
} from "@material-ui/core"
import Client from "../../../../entity/client"
import Booking from "../../../../entity/booking"
import Activity from "../../../../entity/activity"
import InvoiceComposite from "../../../../entity/invoice-composite"
import { useRouter } from "next/router"
import { KooptianInvoices, useInvoiceStream } from "../../../../lib/data/invoice-ops"
import { missing } from "../../../../entity/entity"
import InvoiceCompositeRenderMeta from "../../../entity-render/invoice-composite-render"
import Layout from "../../../layout"
import EntityViewSingle from "../../../entity-view/entity-view-single"
import { Edit } from "@material-ui/icons"
import WithEntity from "../../../entity-view/with-entity"
import { makeStyles } from "@material-ui/core/styles"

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
const InvoiceBookings: React.FunctionComponent<{ entity: InvoiceComposite }> = ({ entity }) => {
  return (
    <Grid container>
      <Grid item>
        {entity.bookings.length === 0 ? "No bookings selected yet." : "...bookings go here"}
      </Grid>
    </Grid>
  )
}
const InvoiceActivities: React.FunctionComponent<{ entity: InvoiceComposite }> = ({ entity }) => {
  return (
    <Grid container spacing={1} direction={"column"}>
      <Grid item>
        <Typography>
          {entity.activities.length === 0 ? "No activities selected yet." : "...activities go here"}
        </Typography>
      </Grid>
      {entity.activities.length === 0 && (
        <Grid item>
          <Typography variant={"caption"}>
            This is where you can add one-offs like laundry, repairs, etc.
          </Typography>
        </Grid>
      )}
    </Grid>
  )
}
const InvoicePage: React.FunctionComponent = () => {
  const router = useRouter()
  const { id } = router.query
  const getInvoice = (data: KooptianInvoices) =>
    data?.invoices.find((i) => i.id === id) || missing(InvoiceCompositeRenderMeta)
  return (
    <Layout restricted={true}>
      <Card>
        <CardContent>
          <Grid
            container
            direction={"column"}
            justify={"center"}
            alignItems={"stretch"}
            alignContent={"center"}
            spacing={1}
          >
            <Grid item>
              <Grid
                container
                alignContent={"flex-start"}
                justify={"flex-start"}
                alignItems={"flex-start"}
              >
                <Grid item>
                  <Typography variant={"h5"}>Invoice Details</Typography>
                </Grid>
              </Grid>
            </Grid>
            <Grid item>
              <EntityViewSingle<InvoiceComposite, KooptianInvoices>
                useStream={useInvoiceStream}
                getEntity={getInvoice}
                fields={["name", "client"]}
                meta={InvoiceCompositeRenderMeta}
                upsert={(i) => {
                  console.log("pretending to upsert invoice:", i)
                  return { data: i, loading: false }
                }}
                embed
              />
            </Grid>
            <Grid item>
              <Grid
                direction={"row"}
                container
                alignItems={"center"}
                alignContent={"center"}
                justify={"flex-start"}
              >
                <Grid item>
                  <Typography variant={"h6"}>Bookings</Typography>
                </Grid>
                <Grid item>
                  <IconButton color={"secondary"}>
                    <Edit />
                  </IconButton>
                </Grid>
              </Grid>
            </Grid>
            <Grid item>
              <WithEntity<InvoiceComposite, KooptianInvoices>
                useStream={useInvoiceStream}
                getEntity={getInvoice}
                component={InvoiceBookings}
              />
            </Grid>
            <Grid item>
              <div />
            </Grid>
            <Grid item>
              <Grid
                direction={"row"}
                container
                alignItems={"center"}
                alignContent={"center"}
                justify={"flex-start"}
              >
                <Grid item>
                  <Typography variant={"h6"}>Activities</Typography>
                </Grid>
                <Grid item>
                  <IconButton color={"secondary"}>
                    <Edit />
                  </IconButton>
                </Grid>
              </Grid>
            </Grid>
            <Grid item>
              <WithEntity<InvoiceComposite, KooptianInvoices>
                useStream={useInvoiceStream}
                getEntity={getInvoice}
                component={InvoiceActivities}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Layout>
  )
}
export default InvoicePage
