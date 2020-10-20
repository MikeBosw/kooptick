import React, { useEffect, useState } from "react"
import {
  AccordionDetails,
  AccordionSummary,
  Card,
  CardContent,
  CardHeader,
  IconButton,
  Theme,
  Typography,
} from "@material-ui/core"
import Booking from "../../../../entity/booking"
import InvoiceComposite from "../../../../entity/invoice-composite"
import { useRouter } from "next/router"
import {
  KooptianInvoices,
  useInvoiceStream,
  useUpdateInvoice,
} from "../../../../lib/data/invoice-ops"
import { meta, missing } from "../../../../entity/entity"
import InvoiceCompositeRenderMeta from "../../../entity-render/invoice-composite-render"
import Layout from "../../../layout"
import EntityViewSingle from "../../../entity-view/entity-view-single"
import { Add, KeyboardArrowUp } from "@material-ui/icons"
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
import EntityView from "../../../entity-view/entity-view"
import { centsToDollarString } from "../../../../lib/money/money"
import { computeFees, computeRevenueCents } from "../../../../lib/invoice/invoice-computation"
import BookingValuationCustom, {
  BookingValuationDefault,
} from "../../../../entity/booking-valuation"
import WithEntity from "../../../entity-view/with-entity"
import { DEFAULT_BOOKING_VALUATION } from "../../../../lib/invoice/booking-computation"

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
  noHeight: {},
}))

const SelectBookings: React.FunctionComponent<{
  show: boolean
  onSave: () => void
  onCancel: () => void
  invoiceId: string
}> = ({ show, invoiceId, onSave, onCancel }) => {
  const classes = useStyles()
  const realtyStream = useRealtyStream()
  const invoiceStream = useInvoiceStream()
  const updateInvoice = useUpdateInvoice()
  const invoiceMaybe = invoiceStream.data?.invoices.find((i) => i.id === invoiceId)
  const persistedSelection = invoiceMaybe?.bookings.map((b) => b.booking) || []
  const [selection, setSelection] = useState<readonly Booking[]>(persistedSelection)
  const [shouldSave, setShouldSave] = useState(false)
  useEffect(() => {
    if (!shouldSave) {
      return
    }
    const newBookingIds = new Set<string>(selection.map((b) => b.id))
    const bookings = invoice.bookings.concat(
      be(realty)
        .bookings.filter((b) => newBookingIds.has(b.id))
        .map((b) => ({ booking: b, valuation: DEFAULT_BOOKING_VALUATION }))
    )
    updateInvoice(invoice, {
      ...invoice,
      bookings,
    }).finally(() => {
      setShouldSave(false)
      onSave()
    })
  }, [shouldSave])

  // TODO: make the realty selectable.
  const realty = realtyStream.data?.realties
    .filter((r) => r.client?.id === invoiceMaybe?.client.id)
    .first()
  if (!isReady(realtyStream) || !isReady(invoiceStream) || !invoiceMaybe || !realty) {
    return <span />
  }
  const invoice = be(invoiceMaybe)
  const onSaveClick = (selection: readonly Booking[]) => {
    setSelection(selection)
    setShouldSave(true)
  }
  const onCancelClick = () => {
    onCancel()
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
          meta={meta(BookingRenderMeta)
            .withRender("status", (s) => (s.toLowerCase().startsWith("cancel") ? "(Canceled)" : ""))
            .withHeader("status", () => " ")
            .build()}
          fields={["range", "guest", "status"]}
          entities={bookings}
          onSave={onSaveClick}
          onCancel={onCancelClick}
          isSaving={shouldSave}
          verb={persistedSelection.length ? "add" : "include"}
          obscured={!show}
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
const InvoiceBookings: React.FunctionComponent<{
  entity: InvoiceComposite
}> = ({ entity: invoice }) => {
  const classes = useStyles()
  const [waiting, setWaiting] = useState(false)
  const updateInvoice = useUpdateInvoice()

  const valuationByBookingId = new Map<string, BookingValuationCustom | BookingValuationDefault>(
    invoice.bookings.map((b) => [b.booking.id, b.valuation])
  )
  if (!invoice.bookings.length) {
    return <Typography>No bookings selected yet.</Typography>
  }
  const onEditClick = (b: Booking) => console.log("fake edit", b)
  const onDeleteClick = (deleted: Booking) => {
    const next: InvoiceComposite = {
      ...invoice,
      bookings: invoice.bookings.filter((b) => b.booking.id !== deleted.id),
    }
    setWaiting(true)
    updateInvoice(invoice, next).finally(() => setWaiting(false))
  }

  return (
    <Gv>
      <EntityView<Booking, InvoiceComposite>
        useStream={() => {
          return { data: invoice, loading: false }
        }}
        fields={["range", "revenueCents", "feeCentsByName"]}
        meta={meta(BookingRenderMeta)
          .withRender("revenueCents", (r, b) => centsToDollarString(computeRevenueCents(b)))
          .withRender("feeCentsByName", (f, b) =>
            centsToDollarString(computeFees(f, b, be(valuationByBookingId.get(b.id))))
          )
          .build()}
        getEntities={() => invoice.bookings.map((b) => b.booking)}
        embed
        onRowClick={() => {
          // do nothing here
        }}
        tableProps={{
          tableBodyClass: classes.noHeight,
          dense: true,
          disabled: waiting,
          onEditClick,
          onDeleteClick,
        }}
      />
    </Gv>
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
  const updateInvoice = useUpdateInvoice()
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
              update={async (prev, next) => {
                await updateInvoice(prev, next)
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
            <SelectBookings
              invoiceId={`${id}`}
              show={showSelectBookings}
              onSave={() => setShowSelectBookings(false)}
              onCancel={() => setShowSelectBookings(false)}
            />
            <WithEntity
              meta={InvoiceCompositeRenderMeta}
              useStream={useInvoiceStream}
              getEntity={getInvoice}
              component={InvoiceBookings}
            />
            <div />
            <Gh left>
              <Typography variant={"h5"}>Activities</Typography>
              <IconButton
                color={showSelectActivities ? "primary" : "secondary"}
                onClick={() => setShowSelectActivities(!showSelectActivities)}
              >
                {showSelectActivities ? <KeyboardArrowUp /> : <Add />}
              </IconButton>
            </Gh>
            <SelectActivities invoiceId={`${id}`} show={showSelectActivities} />
            <WithEntity
              meta={InvoiceCompositeRenderMeta}
              useStream={useInvoiceStream}
              getEntity={getInvoice}
              component={InvoiceActivities}
              componentProps={{}}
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
