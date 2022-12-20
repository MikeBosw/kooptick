import React, { useEffect, useState } from "react"
import {
  Card,
  CardContent,
  CardHeader,
  Collapse,
  Dialog,
  Theme,
  Typography,
} from "@material-ui/core"
import InvoiceComposite from "../../../../entity/invoice-composite"
import { useInvoice, useUpdateInvoice } from "../../../../lib/data/invoice-ops"
import InvoiceCompositeRenderMeta from "../../../entity-render/invoice-composite-render"
import Layout from "../../../layout"
import { Add, KeyboardArrowDown, KeyboardArrowUp } from "@material-ui/icons"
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
import BookingComposite, { BookingCompositeMeta } from "../../../../entity/booking-composite"
import BookingEditor from "../../../booking-editor/booking-editor"
import ContainedTextButton from "../../../contained-text-button"
import { useCreateBookingValuation } from "../../../../lib/data/booking-valuation-ops"
import { cloneValuationForOverriding } from "../../../../lib/invoice/booking-computation"
import ContainedIconButton from "../../../contained-icon-button"
import { be, ifExists } from "../../../../lib/nulls"
import InvoiceAttributeEditor from "../../../invoice-attribute-editor/invoice-attribute-editor"
import { useLoadingEffect, useLoadingOverlayEffect } from "../../../../lib/loading/loading-context"
import BookingResetButton from "../../../booking-editor/booking-reset-button"
import { useValuationStore } from "../../../../lib/data/store/valuation-store-context"
import uuid4 from "../../../../lib/uuid4"
import { useRouter } from "next/router"
import { Cookies } from "../../../../lib/cookies"

Arrays.extend()

const useStyles = makeStyles((theme: Theme) => ({
  roomForDateSelection: {
    minHeight: theme.spacing() * 10,
  },
  noHeight: {},
  invoicePageContentContainer: {
    maxWidth: theme.spacing() * 80,
  },
  bookingEditorView: {
    maxHeight: "85vh",
    overflowY: "scroll",
  },
}))

const InvoiceView: React.FunctionComponent<{ invoiceId: string }> = ({ invoiceId: id }) => {
  const classes = useStyles()
  const [showSelectBookings, setShowSelectBookings] = useState(false)
  const [showSelectAdjustments, setShowSelectAdjustments] = useState(false)
  const [isUpdatingActivities, setIsUpdatingActivities] = useState(false)
  const [exitedBookingEditor, setExitedBookingEditor] = useState(true)
  const [bookingToEdit, setBookingToEdit] = useState<string>()
  // whereas bookingToEdit determines whether the booking editor is visible, bookingToEditInView is
  // what determines the editor's content. this state exists purely for reactivity.
  const [bookingToEditInView, setBookingToEditInView] = useState<string>()
  // bookingToEditSoon exists so that we can toggle the booking editor's visibility a half-second
  // after the Kooptian clicks on the edit button
  const [bookingToEditSoon, setBookingToEditSoon] = useState<string>()
  const [bookingUpdateInProgress, setBookingUpdateInProgress] = useState(false)
  const updateInvoice = useUpdateInvoice()
  const createBookingValuation = useCreateBookingValuation()
  const { data: invoice, loading: loadingInvoiceStream, error } = useInvoice(id)
  const valuationStore = useValuationStore()
  const { data: defaultBookingValuation } = valuationStore.getOrCreateBookingDefault()
  useLoadingEffect("invoice-page-single", { loadingInvoiceStream })
  useLoadingOverlayEffect("invoice-page-single-about-to-edit-booking", { bookingUpdateInProgress })
  useLoadingOverlayEffect("booking-editor-loading", {
    bookingToEditSoon: !!bookingToEditSoon && !bookingToEditInView,
  })
  useEffect(() => {
    if (!bookingToEditSoon) {
      return
    }
    if (bookingToEdit === bookingToEditSoon && bookingToEditInView === bookingToEditSoon) {
      return
    }
    const timeout = setTimeout(() => {
      setBookingToEdit(bookingToEditSoon)
      setBookingToEditInView(bookingToEditSoon)
    }, 1000)
    return () => {
      clearTimeout(timeout)
    }
  }, [bookingToEditSoon, bookingToEdit, bookingToEditInView])

  if (invoice?.deleted || (!loadingInvoiceStream && !error && !invoice)) {
    return (
      <Card>
        <CardHeader title={"No such invoice."} />
        <CardContent>This invoice either does not exist or was deleted.</CardContent>
      </Card>
    )
  }

  if (!defaultBookingValuation) {
    return <span />
  }
  const cloneBookingValuation = async (
    oldInvoice: InvoiceComposite,
    b: BookingComposite
  ): Promise<BookingComposite> => {
    const valuationCopy = cloneValuationForOverriding(b, uuid4())
    const newValuation = await createBookingValuation(valuationCopy)
    const newInvoice: InvoiceComposite = {
      ...oldInvoice,
      bookings: oldInvoice.bookings.map((bc) => {
        if (bc.id !== b.id) {
          return bc
        }
        return {
          ...bc,
          valuation: newValuation,
        }
      }),
    }
    await updateInvoice(oldInvoice, newInvoice)
    return be(newInvoice.bookings.find((bc) => bc.id === b.id))
  }
  const selectBookingToEdit = (b: BookingComposite | undefined) => {
    if (!b) {
      // disable the current timer, if one exists
      setBookingToEditSoon(undefined)
      // close the view
      setBookingToEdit(undefined)
      // do not set bookingToEditInView. let the booking editor clear that value once it's exited.
      return
    }
    if (!invoice) {
      // this is some sort of weird intermediate data loading state, sigh; hopefully never happens
      return
    }
    if (b.valuation.id !== defaultBookingValuation?.id) {
      // we already created a custom valuation for this booking
      console.log(
        `already using custom valuation ${b.valuation.id} for ${defaultBookingValuation.id}, ` +
          `not creating a new one ( booking = ${b.id} )`
      )
      setBookingToEditSoon(b.id)
      return
    }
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
        setBookingToEditSoon(custom.id)
      })
      .finally(() => setBookingUpdateInProgress(false))
  }

  return (
    <span>
      <Card>
        <CardHeader
          title={"Editing Invoice"}
          subheader={ifExists(invoice?.client, (c) => `${c.name} (${c.email})`)}
        />
        <CardContent>
          <div className={classes.invoicePageContentContainer}>
            <Gv>
              <Gh>
                <WithEntity
                  meta={InvoiceCompositeRenderMeta.create()}
                  useStream={() => useInvoice(id)}
                  getEntity={(x) => x}
                  component={InvoiceAttributeEditor}
                />
                <div />
                <div />
                <div />
                <WithEntity
                  meta={InvoiceCompositeRenderMeta.create()}
                  useStream={() => useInvoice(id)}
                  getEntity={(invoice) => invoice}
                  component={InvoiceSummary}
                />
              </Gh>
              <span />
              <span />
              <span />
              <Gh left>
                <span />
                <Typography variant={"h5"}>Bookings</Typography>
                <span />
                <ContainedTextButton
                  onClick={() => {
                    const showSelectBookingsNow = !showSelectBookings
                    setShowSelectBookings(showSelectBookingsNow)
                    if (showSelectBookingsNow) {
                      setShowSelectAdjustments(false)
                    }
                  }}
                  disabled={!!bookingToEditSoon}
                >
                  Add {showSelectBookings ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                </ContainedTextButton>
              </Gh>
              <WithEntity
                meta={InvoiceCompositeRenderMeta.create()}
                useStream={() => useInvoice(id)}
                getEntity={(invoice) => invoice}
                component={InvoiceSelectBookings}
                componentProps={{
                  show: showSelectBookings,
                  onSave: () => setShowSelectBookings(false),
                  onCancel: () => setShowSelectBookings(false),
                }}
              />
              <Dialog
                TransitionProps={{
                  onEntering: () => setExitedBookingEditor(false),
                  onExited: () => {
                    setExitedBookingEditor(true)
                    setBookingToEditInView(undefined)
                  },
                  timeout: { enter: 0, exit: 0 },
                }}
                open={!!bookingToEdit}
              >
                <Card variant={"outlined"} className={classes.bookingEditorView}>
                  <CardContent>
                    <Gv>
                      <Gh spread>
                        <Typography variant={"h6"} style={{ fontWeight: "normal" }}>
                          Edit Booking
                        </Typography>
                        <Gh>
                          <WithEntity
                            meta={BookingCompositeMeta.create()}
                            useStream={() => useInvoice(id)}
                            getEntity={(data) => {
                              return (
                                data?.bookings.find((b) => b.id === bookingToEditInView) ||
                                BookingCompositeMeta.missing()
                              )
                            }}
                            component={BookingResetButton}
                            toComponentProps={(data) => {
                              return {
                                client: be(data).client,
                                invoice: be(data),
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
                        useStream={() => useInvoice(id)}
                        getEntity={(data) => {
                          return (
                            data?.bookings.find((b) => b.id === bookingToEditInView) ||
                            BookingCompositeMeta.missing()
                          )
                        }}
                        component={BookingEditor}
                        toComponentProps={(data) => {
                          return { invoice: be(data) }
                        }}
                      />
                    </Gv>
                  </CardContent>
                </Card>
              </Dialog>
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
                  useStream={() => useInvoice(id)}
                  getEntity={(invoice) => invoice}
                  component={InvoiceViewBookings}
                  componentProps={{
                    onEdit: (b) => selectBookingToEdit(b),
                    actionsDisabled: showSelectBookings || !!bookingToEditSoon,
                  }}
                />
              </div>
              <div />
              <span />
              <Gh left>
                <span />
                <Typography variant={"h5"}>Other Items</Typography>
                <span />
                <ContainedTextButton
                  disabled={isUpdatingActivities}
                  onClick={() => {
                    const showSelectAdjustmentsNow = !showSelectAdjustments
                    setShowSelectAdjustments(showSelectAdjustmentsNow)
                    if (showSelectAdjustmentsNow) {
                      setShowSelectBookings(false)
                    }
                  }}
                >
                  Add{showSelectAdjustments ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                </ContainedTextButton>
              </Gh>
              <WithEntity
                meta={InvoiceCompositeRenderMeta.create()}
                useStream={() => useInvoice(id)}
                getEntity={(invoice) => invoice}
                component={InvoiceSelectActivities}
                componentProps={{
                  show: showSelectAdjustments,
                  onCancel: () => setShowSelectAdjustments(false),
                }}
              />
              <WithEntity
                meta={InvoiceCompositeRenderMeta.create()}
                useStream={() => useInvoice(id)}
                getEntity={(invoice) => invoice}
                component={InvoiceViewActivities}
                componentProps={{
                  disabled: showSelectAdjustments,
                  setIsUpdating: (isUpdating) => {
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
  const { query } = useRouter()
  const { id } = query
  return (
    <Layout restricted={true}>{typeof id === "string" && <InvoiceView invoiceId={id} />}</Layout>
  )
}

export default InvoicePage
