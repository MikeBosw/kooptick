import React, { useEffect, useState } from "react"
import {
  AccordionDetails,
  AccordionSummary,
  Button,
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
import { Moment, unix } from "moment"
import { KooptianRealties, useRealtyStream } from "../../../../lib/data/realty-ops"
import Realty from "../../../../entity/realty"
import BookingRenderMeta from "../../../entity-render/booking-render"
import EntityView from "../../../entity-view/entity-view"
import { be } from "../../../../lib/nulls"
import { isReady } from "../../../../lib/ktg/ktg"
import Arrays from "../../../../lib/arrays"

Arrays.extend()

const useStyles = makeStyles((theme: Theme) => ({
  zero: {
    width: 0,
    height: 0,
    display: "none",
  },
  allowOverflow: {
    overflow: "visible",
  },
  roomForDateSelection: {
    minHeight: theme.spacing() * 10,
  },
  invisible: {
    visibility: "hidden",
  },
  translucent: {
    opacity: 0.25,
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
  const invoiceMaybe = invoiceStream.data?.invoices.find((i) => i.id === invoiceId)
  const persistedSelection = invoiceMaybe?.bookings.map((b) => b.booking) || []
  const [selection, setSelection] = useState<readonly Booking[]>(persistedSelection)
  const [shouldSave, setShouldSave] = useState(false)
  useEffect(() => {
    if (!shouldSave) {
      return
    }
    try {
      const persistedBookingIds = new Set<string>(persistedSelection.map((b) => b.id))
      const newBookingIds = new Set<string>(selection.map((b) => b.id))
      if (
        selection.map((b) => b.id).every((id) => persistedBookingIds.has(id)) &&
        persistedSelection.map((b) => b.id).every((id) => newBookingIds.has(id))
      ) {
        return
      }
      console.log("pretending to set invoice's bookings to", selection)
    } finally {
      setShouldSave(false)
    }
  }, [shouldSave])

  if (!isReady(realtyStream) || !isReady(invoiceStream) || !invoiceMaybe) {
    return <span />
  }
  const onSaveClick = () => setShouldSave(true)
  const invoice = be(invoiceMaybe)
  const realties = realtyStream.data.realties.filter((r) => r.client?.id === invoice.client.id)
  const bookings = realties.map((r) => r.bookings).reduce((a, b) => a.concat(b))
  const minDate = bookings
    .map((b) => b.startTs)
    .sortStable((a, b) => a - b)
    .map((t) => unix(t / 1000))
    .first()
  const maxDate = bookings
    .map((b) => b.endTs)
    .sortStable((a, b) => b - a)
    .map((t) => unix(t / 1000))
    .first()
  const isOutsideRange = (d: Moment) => {
    if (minDate && d.isBefore(minDate)) {
      return true
    }
    if (maxDate && d.isAfter(maxDate)) {
      return true
    }
    return false
  }

  function isWithinFilter(b: Booking) {
    if (startDate && b.startTs < startDate.unix() * 1000) {
      return false
    }
    if (endDate && b.endTs > endDate.clone().add(20, "hours").unix() * 1000) {
      return false
    }
    return true
  }

  return (
    <Accordion elevation={0} expanded={show}>
      <AccordionSummary className={classes.zero} />
      <AccordionDetails>
        <Gv>
          <Gh>
            <Typography variant={"h6"}>Which booking(s) would you like to add?</Typography>
          </Gh>
          <Gh spread>
            <Gh>
              <Typography>Filter by</Typography>
              <DateRangePicker
                startDate={startDate}
                endDate={endDate}
                // start date and end date "ids" are actually labels that help with accessibility
                startDateId="start_date_of_bookings_to_include"
                endDateId="end_date_of_bookings_to_include"
                onDatesChange={({ startDate, endDate }) => {
                  if (
                    (startDate && isOutsideRange(startDate)) ||
                    (endDate && isOutsideRange(endDate))
                  ) {
                    return
                  }
                  setStartDate(startDate)
                  setEndDate(endDate)
                }}
                focusedInput={focusedInput}
                onFocusChange={(focusedInput) => {
                  if (!focusedInput) {
                    if (selection.filter((b) => !isWithinFilter(b))) {
                      setSelection(selection.filter((b) => isWithinFilter(b)))
                    }
                  }
                  setFocusedInput(focusedInput)
                }}
                numberOfMonths={1}
                isOutsideRange={isOutsideRange}
                small
              />
            </Gh>
            <Button
              onClick={onSaveClick}
              variant={"contained"}
              color={"primary"}
              disabled={selection.length === 0 || shouldSave}
            >
              Save
            </Button>
          </Gh>
          {realties.map((r) => {
            return (
              <EntityView<Booking, KooptianRealties, Realty>
                useStream={() => realtyStream}
                getParent={() => r.realty}
                getEntities={() =>
                  r.bookings.filter((b) => {
                    if (!isWithinFilter(b)) {
                      return false
                    }
                    if (persistedSelection.map((b) => b.id).indexOf(b.id) >= 0) {
                      // this entity view is for adding new bookings, not toggling existing ones
                      return false
                    }
                    return true
                  })
                }
                fields={["range", "guest", "status"]}
                meta={BookingRenderMeta}
                tableBodyClass={classes.selectBookingsTable}
                noLabels
                embed
                className={focusedInput ? "translucent" : undefined}
                key={r.realty.id}
                selectionState={[selection, setSelection]}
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
