import React, { useState } from "react"
import {
  AccordionDetails,
  AccordionSummary,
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
import { asEntity, missing } from "../../../../entity/entity"
import InvoiceCompositeRenderMeta from "../../../entity-render/invoice-composite-render"
import Layout from "../../../layout"
import EntityViewSingle from "../../../entity-view/entity-view-single"
import { Add, ArrowUpward, KeyboardArrowUp } from "@material-ui/icons"
import WithEntity from "../../../entity-view/with-entity"
import { makeStyles } from "@material-ui/core/styles"
import Gv from "../../../grid/gv"
import Gh from "../../../grid/gh"
import Accordion from "@material-ui/core/Accordion"
import Gi from "../../../grid/gi"

const useStyles = makeStyles((theme: Theme) => ({
  zero: { width: 0, height: 0, display: "none" },
}))
type InvoiceCompositeDraft = {
  client: Client
  bookings?: Booking[]
  activities?: Activity[]
}

const SelectBookings: React.FunctionComponent<{
  show: boolean
  updateInvoice: (transform: (invoice: InvoiceCompositeDraft) => InvoiceCompositeDraft) => void
}> = ({ show, updateInvoice }) => {
  const classes = useStyles()
  return (
    <Accordion elevation={0} expanded={show}>
      <AccordionSummary className={classes.zero} />
      <AccordionDetails>
        <Gv>
          <Card square elevation={2}>
            <CardHeader titleTypographyProps={{ variant: "subtitle2" }} title={"Add Bookings"} />
            <CardContent>
              <Gv></Gv>
            </CardContent>
          </Card>
        </Gv>
      </AccordionDetails>
    </Accordion>
  )
}

const SelectActivities: React.FunctionComponent<{
  show: boolean
  updateInvoice: (transform: (invoice: InvoiceCompositeDraft) => InvoiceCompositeDraft) => void
}> = ({ show, updateInvoice }) => {
  const classes = useStyles()
  return (
    <Accordion elevation={0} expanded={show}>
      <AccordionSummary className={classes.zero} />
      <AccordionDetails>
        <Gv>...activities go here...</Gv>
      </AccordionDetails>
    </Accordion>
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
    <Gv left>
      <Typography>
        {entity.activities.length === 0 ? "No activities selected yet." : "...activities go here"}
      </Typography>
      {entity.activities.length === 0 && (
        <Typography variant={"caption"}>
          This is where you can add one-offs like laundry, repairs, etc.
        </Typography>
      )}
    </Gv>
  )
}

const InvoicePage: React.FunctionComponent = () => {
  const router = useRouter()
  const { id } = router.query
  const { data } = useInvoiceStream()
  const getInvoice = (data: KooptianInvoices) =>
    data?.invoices.find((i) => i.id === id) || missing(InvoiceCompositeRenderMeta)
  const [showSelectBookings, setShowSelectBookings] = useState(false)
  const [showSelectActivities, setShowSelectActivities] = useState(false)
  return (
    <Layout restricted={true}>
      <Card>
        <CardContent>
          <Gv>
            <Gh left>
              <Typography variant={"h5"}>Edit Invoice</Typography>
            </Gh>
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
            <Gh left>
              <Typography variant={"h6"}>Bookings</Typography>
              <IconButton
                color={"secondary"}
                onClick={() => setShowSelectBookings(!showSelectBookings)}
              >
                {showSelectBookings ? <KeyboardArrowUp /> : <Add />}
              </IconButton>
            </Gh>
            <SelectBookings
              updateInvoice={(transform) => console.log(transform)}
              show={showSelectBookings}
            />
            <WithEntity<InvoiceComposite, KooptianInvoices>
              useStream={useInvoiceStream}
              getEntity={getInvoice}
              component={InvoiceBookings}
            />
            <div />
            <Gh left>
              <Typography variant={"h6"}>Activities</Typography>
              <IconButton
                color={"secondary"}
                onClick={() => setShowSelectActivities(!showSelectActivities)}
              >
                {showSelectActivities ? <KeyboardArrowUp /> : <Add />}
              </IconButton>
            </Gh>
            <SelectActivities
              updateInvoice={(transform) => console.log(transform)}
              show={showSelectActivities}
            />
            <WithEntity<InvoiceComposite, KooptianInvoices>
              useStream={useInvoiceStream}
              getEntity={getInvoice}
              component={InvoiceActivities}
            />
          </Gv>
        </CardContent>
      </Card>
    </Layout>
  )
}
export default InvoicePage
