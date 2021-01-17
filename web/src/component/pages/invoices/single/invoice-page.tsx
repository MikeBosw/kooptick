import React, { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, Collapse, Theme, Typography } from "@material-ui/core"
import InvoiceComposite from "../../../../entity/invoice-composite"
import { useRouter } from "next/router"
import { KooptianInvoices, useInvoices, useUpdateInvoice } from "../../../../lib/data/invoice-ops"
import InvoiceCompositeRenderMeta from "../../../entity-render/invoice-composite-render"
import Layout from "../../../layout"
import { Add, KeyboardArrowUp } from "@material-ui/icons"
import { makeStyles } from "@material-ui/core/styles"
import Gv from "../../../grid/gv"
import Gh from "../../../grid/gh"
import Arrays from "../../../../lib/arrays"
import WithEntity from "../../../entity-view/with-entity"
import InvoiceSelectBookings from "./invoice-select-bookings"
import InvoiceViewBookings from "./invoice-view-bookings"
import InvoiceSelectActivities from "./invoice-select-activities"
import stylez from "../../../../styles/Common.module.css"
import { InvoiceViewActivities } from "./invoice-view-activities"
import InvoiceSummary from "./invoice-summary"
import BookingComposite, {
  asBookingComposite,
  BookingCompositeMeta,
} from "../../../../entity/booking-composite"
import BookingEditor from "../../../booking-editor/booking-editor"
import ContainedTextButton from "../../../contained-text-button"
import { useCreateBookingValuation } from "../../../../lib/data/booking-valuation-ops"
import { bookingValuationCopy } from "../../../../lib/invoice/booking-computation"
import ContainedIconButton from "../../../contained-icon-button"
import { be } from "../../../../lib/nulls"
import InvoiceAttributeEditor from "../../../invoice-attribute-editor/invoice-attribute-editor"
import { useLoadingEffect } from "../../../../lib/loading/loading-context"
import BookingResetButton from "../../../booking-editor/booking-reset-button"
import { getBooking } from "../../../../lib/ktg/ktg-invoice"
import uuid4 from "../../../../lib/uuid4"
import { useValuationStore } from "../../../../lib/data/store/valuation-store-context"
import { useAlerts } from "../../../../lib/alerts/alerts-context"
import { IS_DEV } from "../../../../lib/env/env"

Arrays.extend()

const useStyles = makeStyles((theme: Theme) => ({
  roomForDateSelection: {
    minHeight: theme.spacing() * 10,
  },
  noHeight: {},
  invoicePageContentContainer: {
    maxWidth: theme.spacing() * 80,
  },
}))

const InvoiceView: React.FunctionComponent = () => {
  const classes = useStyles()
  const router = useRouter()
  const { id } = router.query
  const getInvoice = (data: KooptianInvoices) =>
    data?.invoices.find((i) => i.id === id) || InvoiceCompositeRenderMeta.missing()
  const [everDidAnything, setEverDidAnything] = useState(false)
  const [showSelectBookings, setShowSelectBookings] = useState(false)
  const [showSelectAdjustments, setShowSelectAdjustments] = useState(false)
  const [isUpdatingActivities, setIsUpdatingActivities] = useState(false)
  const [exitedBookingEditor, setExitedBookingEditor] = useState(true)
  const [bookingToEdit, setBookingToEdit] = useState<string>()
  // this state exists purely for cosmetic reasons - prevents a size flickering.
  const [bookingToEditInView, setBookingToEditInView] = useState<string>()
  const [bookingUpdateInProgress, setBookingUpdateInProgress] = useState(false)
  const updateInvoice = useUpdateInvoice()
  const createBookingValuation = useCreateBookingValuation()
  const { data } = useInvoices()
  const valuationStore = useValuationStore()
  const { data: defaultBookingValuation } = valuationStore.getOrCreateBookingDefault()
  useLoadingEffect("invoice-page-single", !data, [!data])
  const { alerter } = useAlerts()
  const [didAlert, setDidAlert] = useState(false)
  useEffect(() => {
    if (didAlert) {
      return
    }
    setDidAlert(true)
    if (IS_DEV) {
      alerter.tellKooptian(
        "TD: detect when settings are old, display some sort of Use Latest Settings action."
      )
    }
  })

  if (!defaultBookingValuation) {
    return <span />
  }
  const cloneBookingValuation = async (
    oldInvoice: InvoiceComposite,
    b: BookingComposite
  ): Promise<BookingComposite> => {
    const newValuation = await createBookingValuation(
      bookingValuationCopy(b.valuation, { id: uuid4(), isDefault: false })
    )
    const newInvoice: InvoiceComposite = {
      ...oldInvoice,
      bookings: oldInvoice.bookings.map((bc) => {
        if (bc.booking.id !== b.id) {
          return bc
        }
        return { booking: bc.booking, context: bc.context, valuation: newValuation }
      }),
    }
    await updateInvoice(oldInvoice, newInvoice)
    return asBookingComposite(be(newInvoice.bookings.find((bc) => bc.booking.id === b.id)), b.meta)
  }
  const selectBookingToEdit = (b: BookingComposite | undefined) => {
    setEverDidAnything(true)
    if (!b) {
      setBookingToEdit(b)
      // do not set bookingToEditInView. let the booking editor clear that value once it's exited.
      return
    }
    const invoice = data?.invoices.find((i) => i.id === id)
    if (!invoice) {
      // this is some sort of weird intermediate data loading state, sigh; hopefully never happens
      return
    }
    if (b.valuation.id !== defaultBookingValuation.id) {
      // we already created a custom valuation for this booking
      setBookingToEdit(b.id)
      setBookingToEditInView(b.id)
      return
    }
    setBookingUpdateInProgress(true)
    cloneBookingValuation(invoice, b)
      .then((custom) => {
        console.log(
          "created custom valuation for booking",
          b.id,
          " - was:",
          b.valuation,
          "now:",
          custom.valuation
        )
        setBookingToEdit(custom.id)
        setBookingToEditInView(custom.id)
      })
      .finally(() => setBookingUpdateInProgress(false))
  }

  return (
    <span>
      <Card>
        <CardHeader
          title={"Editing Invoice"}
          subheader={data?.invoices.find((i) => i.id === id)?.client.name}
        />
        <CardContent>
          <div className={classes.invoicePageContentContainer}>
            <Gv>
              <Gh>
                <WithEntity
                  meta={InvoiceCompositeRenderMeta.create()}
                  useStream={useInvoices}
                  getEntity={getInvoice}
                  component={InvoiceAttributeEditor}
                />
                <div />
                <div />
                <div />
                <WithEntity
                  meta={InvoiceCompositeRenderMeta.create()}
                  useStream={useInvoices}
                  getEntity={getInvoice}
                  component={InvoiceSummary}
                />
              </Gh>
              <span />
              <span />
              <span />
              <Gh left>
                <ContainedIconButton
                  wee
                  color={"secondary"}
                  onClick={() => {
                    setEverDidAnything(true)
                    const showSelectBookingsNow = !showSelectBookings
                    setShowSelectBookings(showSelectBookingsNow)
                    if (showSelectBookingsNow) {
                      setShowSelectAdjustments(false)
                    }
                  }}
                  disabled={!!bookingToEdit}
                >
                  {showSelectBookings ? <KeyboardArrowUp /> : <Add />}
                </ContainedIconButton>
                <Typography variant={"h5"}>Bookings</Typography>
              </Gh>
              <InvoiceSelectBookings
                invoiceId={`${id}`}
                show={showSelectBookings}
                onSave={() => setShowSelectBookings(false)}
                onCancel={() => setShowSelectBookings(false)}
              />
              <Collapse
                onEntering={() => setExitedBookingEditor(false)}
                onExited={() => {
                  setExitedBookingEditor(true)
                  setBookingToEditInView(undefined)
                }}
                timeout={{ enter: 500, exit: 500 }}
                in={!!bookingToEdit}
              >
                <Card variant={"outlined"}>
                  <CardContent>
                    <Gv>
                      <Gh spread>
                        <Typography variant={"h6"} style={{ fontWeight: "normal" }}>
                          Edit Booking
                        </Typography>
                        <Gh>
                          <WithEntity
                            meta={BookingCompositeMeta.create()}
                            useStream={useInvoices}
                            getEntity={(data) => {
                              return getBooking(data, `${id}`, bookingToEditInView)
                            }}
                            component={BookingResetButton}
                            toComponentProps={(data) => {
                              return {
                                client: be(data.invoices.find((i) => i.id === id)).client,
                                invoice: be(data.invoices.find((i) => i.id === id)),
                              }
                            }}
                          />
                          <ContainedTextButton onClick={() => selectBookingToEdit(undefined)}>
                            Close
                          </ContainedTextButton>
                        </Gh>
                      </Gh>
                      <WithEntity
                        meta={BookingCompositeMeta.create()}
                        useStream={useInvoices}
                        getEntity={(data) => {
                          return getBooking(data, `${id}`, bookingToEditInView)
                        }}
                        component={BookingEditor}
                        toComponentProps={(data) => {
                          return { invoice: be(data?.invoices.find((i) => i.id === id)) }
                        }}
                      />
                    </Gv>
                  </CardContent>
                </Card>
              </Collapse>
              <div
                style={
                  bookingToEdit || !exitedBookingEditor || bookingUpdateInProgress
                    ? {
                      opacity: 0.5,
                      pointerEvents: "none",
                    }
                    : {}
                }
              >
                <WithEntity
                  meta={InvoiceCompositeRenderMeta.create()}
                  useStream={useInvoices}
                  getEntity={getInvoice}
                  component={InvoiceViewBookings}
                  componentProps={{
                    onEdit: (b) => selectBookingToEdit(b),
                    actionsDisabled: showSelectBookings || !!bookingToEdit,
                  }}
                />
              </div>
              <div />
              <span />
              <Gh left>
                <ContainedIconButton
                  wee
                  color={"secondary"}
                  disabled={isUpdatingActivities}
                  onClick={() => {
                    setEverDidAnything(true)
                    const showSelectAdjustmentsNow = !showSelectAdjustments
                    setShowSelectAdjustments(showSelectAdjustmentsNow)
                    if (showSelectAdjustmentsNow) {
                      setShowSelectBookings(false)
                    }
                  }}
                >
                  {showSelectAdjustments ? <KeyboardArrowUp /> : <Add />}
                </ContainedIconButton>
                <Typography variant={"h5"}>Other Items</Typography>
              </Gh>
              <WithEntity
                meta={InvoiceCompositeRenderMeta.create()}
                useStream={useInvoices}
                getEntity={getInvoice}
                component={InvoiceSelectActivities}
                componentProps={{
                  show: showSelectAdjustments,
                  onCancel: () => setShowSelectAdjustments(false),
                }}
              />
              <WithEntity
                meta={InvoiceCompositeRenderMeta.create()}
                useStream={useInvoices}
                getEntity={getInvoice}
                component={InvoiceViewActivities}
                componentProps={{
                  disabled: showSelectAdjustments,
                  setIsUpdating: (isUpdating) => {
                    setEverDidAnything(true)
                    setIsUpdatingActivities(isUpdating)
                  },
                }}
              />
            </Gv>
          </div>
        </CardContent>
      </Card>
      <div
        className={
          showSelectAdjustments || showSelectBookings ? classes.roomForDateSelection : stylez.zero
        }
      />
      <div style={{ height: "35vh" }} />
    </span>
  )
}

const InvoicePage: React.FunctionComponent = () => {
  return (
    <Layout restricted={true}>
      <InvoiceView />
    </Layout>
  )
}

export default InvoicePage
