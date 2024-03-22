import React, { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, Collapse, Dialog, Theme, Typography } from "@mui/material"
import InvoiceComposite from "../../../../entity/invoice-composite"
import {
  useInvoice,
  useInvoiceViewCount,
  useUpdateInvoice,
  useUpdateInvoiceNonVersioned,
} from "../../../../lib/data/invoice-ops"
import InvoiceCompositeRenderMeta from "../../../entity-render/invoice-composite-render"
import Layout from "../../../layout"
import { KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material"
import makeStyles from "@mui/styles/makeStyles"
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
import {
  useCreateBookingValuation,
  useDefaultBookingValuationStream,
} from "../../../../lib/data/booking-valuation-ops"
import { cloneValuationForOverriding } from "../../../../lib/invoice/booking-computation"
import { be, ifExists } from "../../../../lib/nulls"
import InvoiceAttributeEditor from "../../../invoice-attribute-editor/invoice-attribute-editor"
import { useLoadingEffect, useLoadingOverlayEffect } from "../../../../lib/loading/loading-context"
import BookingResetButton from "../../../booking-editor/booking-reset-button"
import uuid4 from "../../../../lib/uuid4"
import { useRouter } from "next/router"
import { useKooptianPrefs, useUpdateKooptianPrefs } from "../../../../lib/data/kooptian-ops"
import { KtLink } from "../../../kt-link"
import moment from "moment"
import { useAlerts } from "../../../../lib/alerts/alerts-context"
import Confirm from "../../../confirm/confirm"
import { useAuth } from "../../../../lib/auth/auth-context"
import { IMPERSONATION_DEBUG_MODE } from "../../../../lib/auth/auth-dev"
import { Env } from "../../../../lib/env/env"
import { doesExist } from "../../../../entity/invoice"
import { useDefaultInvoiceCurrency } from "../../../../lib/data/i18n-ops"

Arrays.extend()

const useStyles = makeStyles((theme: Theme) => ({
  noobieCard: {
    marginBottom: theme.spacing(2),
  },
  noobieCardContent: {
    backgroundColor: "rgb(237, 247, 237)",
    "&:last-child": {
      paddingBottom: theme.spacing(),
    },
  },
  roomForDateSelection: {
    minHeight: theme.spacing(10),
  },
  noHeight: {},
  invoicePageContentContainer: {
    maxWidth: theme.spacing(100),
  },
  bookingEditorView: {
    maxHeight: "85vh",
    overflowY: "scroll",
  },
  bookingEditorDialog: {
    maxWidth: "85vw",
  },
}))

const NoobieHelper: React.FunctionComponent<{ invoice?: InvoiceComposite }> = ({ invoice }) => {
  const { data: views } = useInvoiceViewCount()
  const [showBumper, setShowBumper] = useState(false)
  const [showDialog, setShowDialog] = useState(false)
  const { data: prefs } = useKooptianPrefs()
  const updatePrefs = useUpdateKooptianPrefs()
  const { alerter } = useAlerts()
  useEffect(() => {
    if (!invoice || invoice.bookings.length === 0) {
      // if their invoice shows no bookings, there's no point explaining how formulas work
      return
    }
    if (prefs === undefined) {
      // if we don't know how many times they've viewed their invoice, we can't make a decision
      return
    }
    if (prefs.views?.invoiceEditor.hasEverSeenWelcomePopUp) {
      // they have already seen this message, so no need to show them the welcome prompt
      return
    }
    const timer = setTimeout(() => {
      setShowDialog(true)
    }, 600)
    return () => clearTimeout(timer)
  }, [invoice, prefs])
  useEffect(() => {
    if (showDialog) {
      // if the dialog is open, we don't want to show the bumper yet
      return
    }
    if (!invoice || invoice.bookings.length === 0) {
      // if their invoice shows no bookings, there's no point explaining how formulas work
      return
    }
    if (views === undefined) {
      // if we don't know how many times they've viewed their invoice, we can't make a decision
      return
    }
    if (views > 3) {
      // they have already seen a few different invoices, let's give it a rest
      return
    }
    const timer = setTimeout(() => {
      setShowBumper(true)
    }, 500)
    return () => clearTimeout(timer)
  }, [invoice, views, showDialog])
  const classes = useStyles()

  const closeDialog = () => {
    setShowDialog(false)
    if (!prefs) {
      // this is a bug, we should not have been showing the dialog in the first place in this case
      return
    }
    const { views, ...oldPrefs } = prefs
    const { invoiceEditor: oldInvoiceEditor, ...oldViews } = views || {
      invoiceEditor: { hasEverEditedLogo: false, hasEverEditedManagementFee: false },
    }
    if (IMPERSONATION_DEBUG_MODE && !Env.dev) {
      console.log("not updating hasEverSeenWelcomePopUp because in admin mode in prod")
      return
    }
    updatePrefs({
      ...oldPrefs,
      views: { ...oldViews, invoiceEditor: { ...oldInvoiceEditor, hasEverSeenWelcomePopUp: true } },
    }).catch((e) => {
      console.error("failed to mark invoice editor welcome popup as seen", { error: e })
      alerter.alertAdmin(
        "failed to mark invoice editor welcome popup as seen",
        "kooptian will see the pop-up multiple times and get annoyed",
        { error: e }
      )
    })
  }

  return (
    <span>
      <Confirm
        title={"Customizing Your Invoice Formula"}
        open={showDialog}
        onCancel={closeDialog}
        onConfirm={closeDialog}
        hideCancelButton={true}
      >
        <Gv>
          <Typography variant="h6">Welcome!</Typography>
          <Typography variant="body1" color={"black"}>
            Take a look at the bookings on this invoice. Are they correct?
          </Typography>
          <Typography variant="body1" color={"black"}>
            If so, the default formula probably works for you.
          </Typography>
        </Gv>
      </Confirm>

      <Collapse in={showBumper}>
        {
          <Card elevation={1} className={classes.noobieCard}>
            <CardContent className={classes.noobieCardContent}>
              <Gv>
                <Gh>
                  <Typography>
                    Your invoice formula can be modified on the{" "}
                    <KtLink href={"/settings#booking-income"}>Settings</KtLink> page.
                  </Typography>
                </Gh>
                <div />
                <Gh>
                  <Typography>
                    For guidance, feel free to book a chat with us on our{" "}
                    <KtLink href={"https://calendly.com/kooptick/onboarding"} newTab>
                      Calendly
                    </KtLink>{" "}
                    page.
                  </Typography>
                </Gh>
                <div />
              </Gv>
            </CardContent>
          </Card>
        }
      </Collapse>
    </span>
  )
}

const InvoiceView: React.FunctionComponent<{ invoiceId: string }> = ({ invoiceId: id }) => {
  const classes = useStyles()
  const { data: currency, loading: loadingCurrency } = useDefaultInvoiceCurrency()
  const [showSelectBookings, setShowSelectBookings] = useState(false)
  const [showSelectAdjustments, setShowSelectAdjustments] = useState(false)
  const [isUpdatingActivities, setIsUpdatingActivities] = useState(false)
  const [exitedBookingEditor, setExitedBookingEditor] = useState(true)
  const [bookingToEdit, setBookingToEdit] = useState<string>()
  // bookingToEditSoon exists so that we can toggle the booking editor's visibility a half-second
  // after the Kooptian clicks on the edit button
  const [bookingUpdateInProgress, setBookingUpdateInProgress] = useState(false)
  const updateInvoice = useUpdateInvoice()
  const createBookingValuation = useCreateBookingValuation()
  const invoiceResult = useInvoice(id)
  const { data: invoice, loading: loadingInvoiceStream, error } = invoiceResult
  const { data: defaultBookingValuation } = useDefaultBookingValuationStream()
  useLoadingEffect("invoice-page-single", { loadingInvoiceStream, loadingCurrency })
  useLoadingOverlayEffect("invoice-page-single-about-to-edit-booking", { bookingUpdateInProgress })
  useEffect(() => {
    if (!invoice) {
      return
    }
    (window as unknown as { invoice: unknown }).invoice = invoice
  }, [invoice])

  const setBookingToEditSoon = (bookingToEditSoon: string | undefined) => {
    setBookingToEdit(bookingToEditSoon)
  }
  if ((!!invoice && !doesExist(invoice)) || (!loadingInvoiceStream && !error && !invoice)) {
    return (
      <Card>
        <CardHeader title={"No such invoice."} />
        <CardContent>This invoice either does not exist or was deleted.</CardContent>
      </Card>
    )
  }
  if (!defaultBookingValuation || !currency) {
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
              <NoobieHelper invoice={invoice} />
              <Gh>
                <WithEntity
                  meta={InvoiceCompositeRenderMeta.create()}
                  useStream={() => invoiceResult}
                  getEntity={(x) => x}
                  component={InvoiceAttributeEditor}
                />
                <div />
                <div />
                <div />
                <WithEntity
                  meta={InvoiceCompositeRenderMeta.create()}
                  useStream={() => invoiceResult}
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
                  disabled={!!bookingToEdit}
                >
                  Add {showSelectBookings ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                </ContainedTextButton>
              </Gh>
              <WithEntity
                meta={InvoiceCompositeRenderMeta.create()}
                useStream={() => invoiceResult}
                getEntity={(invoice) => invoice}
                component={InvoiceSelectBookings}
                componentProps={{
                  show: showSelectBookings,
                  currency: currency,
                  onSave: () => setShowSelectBookings(false),
                  onCancel: () => setShowSelectBookings(false),
                }}
              />
              <Dialog
                TransitionProps={{
                  onEntering: () => setExitedBookingEditor(false),
                  onExited: () => {
                    setExitedBookingEditor(true)
                  },
                  timeout: { enter: 0, exit: 0 },
                }}
                onClose={() => {
                  if (bookingToEdit !== undefined) {
                    selectBookingToEdit(undefined)
                  }
                }}
                open={!!bookingToEdit}
                PaperProps={{ className: classes.bookingEditorDialog }}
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
                            useStream={() => invoiceResult}
                            getEntity={(data) => {
                              return (
                                data?.bookings.find((b) => b.id === bookingToEdit) ||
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
                        useStream={() => invoiceResult}
                        getEntity={(data) => {
                          return (
                            data?.bookings.find((b) => b.id === bookingToEdit) ||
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
                  useStream={() => invoiceResult}
                  getEntity={(invoice) => invoice}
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
                useStream={() => invoiceResult}
                getEntity={(invoice) => invoice}
                component={InvoiceSelectActivities}
                componentProps={{
                  show: showSelectAdjustments,
                  onCancel: () => setShowSelectAdjustments(false),
                }}
              />
              <WithEntity
                meta={InvoiceCompositeRenderMeta.create()}
                useStream={() => invoiceResult}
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

const InvoicePageImpl: React.FC<{ id: string; isReady: boolean }> = ({ id, isReady }) => {
  const { data: prefs } = useKooptianPrefs()
  const { kooptian } = useAuth()
  const { alerter } = useAlerts()
  const updateInvoice = useUpdateInvoiceNonVersioned()
  const { data: invoice } = useInvoice(`${id}`)
  const [didUpdateViewTs, setDidUpdateViewTs] = React.useState<string>()
  useEffect(() => {
    // we want to track the number of times they have viewed an invoice for various reasons.
    // for one thing, we shouldn't show them the paywall if they have never viewed an invoice.
    // for another, we should show them helpful information when they're first getting started.
    if (!prefs || !isReady || didUpdateViewTs === id || !invoice) {
      return
    }
    setDidUpdateViewTs(id)
    if (IMPERSONATION_DEBUG_MODE && kooptian) {
      // do not increase this counter when viewing as admin
      return
    }
    updateInvoice(invoice, { whenLastViewed: moment() }).catch((e) => {
      console.error("failed to update last-view timestamp for this invoice", { e })
    })
  }, [prefs, id, isReady, didUpdateViewTs, invoice])
  useEffect(() => {
    if (!kooptian || !invoice) {
      return
    }
    if (!IMPERSONATION_DEBUG_MODE) {
      alerter.mentionToAdmin(`viewing invoice "${invoice.name}"`, "")
    }
  }, [kooptian, invoice])

  return <Layout restricted={true}>{<InvoiceView invoiceId={id} />}</Layout>
}

const InvoicePage: React.FunctionComponent = () => {
  const { query, isReady } = useRouter()
  const { id } = query
  if (!id) {
    return <span />
  }
  return <InvoicePageImpl id={`${id}`} isReady={isReady} />
}

export default InvoicePage
