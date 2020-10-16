import React, { useState } from "react"
import {
  AccordionDetails,
  AccordionSummary,
  Card,
  CardContent,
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
import { Add, KeyboardArrowUp } from "@material-ui/icons"
import WithEntity from "../../../entity-view/with-entity"
import { makeStyles } from "@material-ui/core/styles"
import Gv from "../../../grid/gv"
import Gh from "../../../grid/gh"
import Accordion from "@material-ui/core/Accordion"
import { DateRangePicker } from "react-dates"
import { Moment } from "moment"
import { KooptianRealties, useRealtyStream } from "../../../../lib/data/realty-ops"
import Realty from "../../../../entity/realty"
import { getBookings, getRealty } from "../../../../lib/ktg/ktg-realty"
import BookingRenderMeta from "../../../entity-render/booking-render"
import EntityView from "../../../entity-view/entity-view"
import { be } from "../../../../lib/nulls"

const useStyles = makeStyles((theme: Theme) => ({
  zero: { width: 0, height: 0, display: "none" },
  allowOverflow: { overflow: "visible" },
  roomForDateSelection: {
    minHeight: theme.spacing() * 10,
  },
  selectBookingsTable: {
    height: "30vh",
  },
}))
type InvoiceCompositeDraft = {
  client: Client
  bookings?: Booking[]
  activities?: Activity[]
}

const SelectBookings: React.FunctionComponent<{
  show: boolean
  invoiceId: string
}> = ({ show, invoiceId }) => {
  const classes = useStyles()
  const [startDate, setStartDate] = useState<Moment | null>(null)
  const [endDate, setEndDate] = useState<Moment | null>(null)
  const [focusedInput, setFocusedInput] = useState<"startDate" | "endDate" | null>(null)
  const realtyStream = useRealtyStream()
  const invoiceStream = useInvoiceStream()
  const updateInvoice: (invoice: InvoiceCompositeDraft) => void = (invoice) =>
    console.log("pretending to update invoice", invoice)
  if (
    realtyStream.loading ||
    realtyStream.error ||
    !realtyStream.data ||
    invoiceStream.loading ||
    invoiceStream.error ||
    !invoiceStream.data
  ) {
    return <span />
  }
  const invoice = be(invoiceStream.data.invoices.find((i) => i.id === invoiceId))
  return (
    <Accordion elevation={0} expanded={show}>
      <AccordionSummary className={classes.zero} />
      <AccordionDetails>
        <Gv>
          <Gh>
            <Typography>Which booking(s) would you like to include?</Typography>
          </Gh>
          <Gh>
            <DateRangePicker
              startDate={startDate}
              endDate={endDate}
              // start date and end date "ids" are actually labels that help with accessibility
              startDateId="start_date_of_bookings_to_include"
              endDateId="end_date_of_bookings_to_include"
              onDatesChange={({ startDate, endDate }) => {
                setStartDate(startDate)
                setEndDate(endDate)
              }}
              focusedInput={focusedInput}
              onFocusChange={(focusedInput) => {
                setFocusedInput(focusedInput)
              }}
              numberOfMonths={1}
              small
            />
          </Gh>
          {realtyStream.data.realties
            .filter((r) => r.client?.id === invoice.client.id)
            .map((r) => {
              return (
                <EntityView<Booking, KooptianRealties, Realty>
                  useStream={() => realtyStream}
                  getParent={() => r.realty}
                  getEntities={() => r.bookings}
                  fields={["startTs", "endTs", "guest"]}
                  meta={BookingRenderMeta}
                  tableBodyClass={classes.selectBookingsTable}
                  noLabels
                  embed
                  key={r.realty.id}
                />
              )
            })}
        </Gv>
      </AccordionDetails>
    </Accordion>
  )
}

const SelectActivities: React.FunctionComponent<{
  show: boolean
  invoiceId: string
}> = ({ show, invoiceId }) => {
  const classes = useStyles()
  return (
    <Accordion elevation={0} expanded={show}>
      <AccordionSummary className={classes.zero} />
      <AccordionDetails>
        <Gv>...activities for invoice {invoiceId} go here...</Gv>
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
  const classes = useStyles()
  const router = useRouter()
  const { id } = router.query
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
            <SelectBookings invoiceId={`${id}`} show={showSelectBookings} />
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
            <SelectActivities invoiceId={`${id}`} show={showSelectActivities} />
            <WithEntity<InvoiceComposite, KooptianInvoices>
              useStream={useInvoiceStream}
              getEntity={getInvoice}
              component={InvoiceActivities}
            />
          </Gv>
        </CardContent>
      </Card>
      <div
        className={
          showSelectActivities || showSelectBookings ? classes.roomForDateSelection : classes.zero
        }
      />
    </Layout>
  )
}
export default InvoicePage
