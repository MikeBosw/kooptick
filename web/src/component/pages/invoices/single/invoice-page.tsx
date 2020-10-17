import React, { useEffect, useState } from "react"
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
import { useRealtyStream } from "../../../../lib/data/realty-ops"
import BookingRenderMeta from "../../../entity-render/booking-render"
import { be } from "../../../../lib/nulls"
import { isReady } from "../../../../lib/ktg/ktg"
import Arrays from "../../../../lib/arrays"
import EntitySelectByDate from "../../../entity-view/entity-select-by-date"

Arrays.extend()

const useStyles = makeStyles((theme: Theme) => ({
  zero: {
    width: 0,
    height: 0,
    display: "none",
  },
  roomForDateSelection: {
    minHeight: theme.spacing() * 10,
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

  // TODO: make the realty selectable.
  const realty = realtyStream.data?.realties
    .filter((r) => r.client?.id === invoiceMaybe?.client.id)
    .first()
  if (!isReady(realtyStream) || !isReady(invoiceStream) || !invoiceMaybe || !realty) {
    return <span />
  }
  const onSaveClick = (selection: readonly Booking[]) => {
    setSelection(selection)
    setShouldSave(true)
  }
  const bookings = realty.bookings.filter((b) => {
    // this view is for selecting new bookings to add, not toggling existing ones
    return persistedSelection.map((b) => b.id).indexOf(b.id) < 0
  })
  return (
    <Accordion elevation={0} expanded={show}>
      <AccordionSummary className={classes.zero} />
      <AccordionDetails>
        <EntitySelectByDate
          meta={BookingRenderMeta}
          fields={["range", "guest", "status"]}
          entities={bookings}
          initialSelection={persistedSelection}
          onSave={onSaveClick}
          isSaving={shouldSave}
        />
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
        <CardHeader subheader={"Editing Invoice"} />
        <CardContent>
          <Gv>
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
              <Typography variant={"h5"}>Bookings</Typography>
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
              <Typography variant={"h5"}>Activities</Typography>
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
