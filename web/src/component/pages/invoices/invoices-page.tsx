import React, { MouseEventHandler, useEffect, useRef, useState } from "react"
import Layout from "../../layout"
import EntityView from "../../entity-view/entity-view"
import { useInvoices, useUpdateInvoice } from "../../../lib/data/invoice-ops"
import { getInvoices } from "../../../lib/ktg/ktg-invoice"
import InvoiceCompositeRenderMeta from "../../entity-render/invoice-composite-render"
import Gv from "../../grid/gv"
import { Archive, DeleteForever, RestoreFromTrash, Send } from "@material-ui/icons"
import ContainedIconButton from "../../contained-icon-button"

import { makeStyles } from "@material-ui/core/styles"
import { Card, CardContent, FormControlLabel, Switch, Theme, Typography } from "@material-ui/core"
import InvoiceComposite from "../../../entity/invoice-composite"
import ContainedTextButton from "../../contained-text-button"
import { useLoadingRouterWithLoadingKey } from "../../../lib/route/loading-router"
import Gh from "../../grid/gh"
import Confirm from "../../confirm/confirm"
import { InvoiceEmails } from "../../../entity/invoice-email"
import Arrays from "../../../lib/arrays"

Arrays.extend()

const useStyles = makeStyles((theme: Theme) => ({
  slightlyWideButton: {
    width: theme.spacing() * 6,
  },
  danger: {
    backgroundColor: "black",
  },
  invoiceActionBox: {
    width: theme.spacing() * 45,
  },
  archiveButton: {
    background: theme.palette.primary.dark,
  },
  restoreButton: {
    background: theme.palette.secondary.light,
  },
}))

const MailActionButton: React.FunctionComponent<{ invoice: InvoiceComposite }> = ({ invoice }) => {
  const [updating, setUpdating] = useState(false)
  const [showEmailPrompt, setShowEmailPrompt] = useState(false)
  const [emailPromptTitle, setEmailPromptTitle] = useState("")
  const onClick: MouseEventHandler = (e) => {
    e.stopPropagation() // do not navigate to the single-invoice view
    const email = invoice.emails.first()
    const status = email && InvoiceEmails.getStatus(email)
    if (status?.name && status.name !== "succeeded") {
      setEmailPromptTitle("")
      setShowEmailPrompt(true)
    } else {
      setUpdating(true)
    }
  }
  const onConfirmEmail = () => {
    setUpdating(true)
  }
  const onCancelEmail = () => setShowEmailPrompt(false)
  return (
    <span>
      <Confirm
        open={showEmailPrompt}
        onConfirm={onConfirmEmail}
        onCancel={onCancelEmail}
        title={emailPromptTitle}
      ></Confirm>
      <ContainedIconButton
        disabled={updating}
        wee
        className={""}
        color={"primary"}
        caption={"Send"}
        onClick={onClick}
      >
        <Send />
      </ContainedIconButton>
    </span>
  )
}

const InvoiceActions: React.FunctionComponent<{ entity: InvoiceComposite }> = ({
  entity: invoice,
}) => {
  const classes = useStyles()
  const updateInvoice = useUpdateInvoice()
  const [shouldToggleArchival, setShouldToggleArchival] = useState(false)
  const [shouldDestroy, setShouldDestroy] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [showDestroyConfirmation, setShowDestroyConfirmation] = useState(false)
  const visible = !invoice.archived
  const archiveToggleCaption = visible ? "Archive" : "Restore"
  useEffect(() => {
    if (!shouldToggleArchival && !shouldDestroy) {
      return
    }
    setUpdating(true)
    setShouldToggleArchival(false)
    setShouldDestroy(false)
    let unmounted = false
    const archived = shouldToggleArchival ? !invoice.archived : invoice.archived
    updateInvoice(invoice, { ...invoice, archived, deleted: shouldDestroy }).finally(() => {
      if (unmounted) {
        return
      }
      setUpdating(false)
    })
    return () => {
      unmounted = true
    }
  }, [shouldToggleArchival, shouldDestroy, updating])
  const archiveToggleAction: MouseEventHandler = (e) => {
    e.stopPropagation() // do not navigate to the single-invoice view
    setShouldToggleArchival(true)
  }
  const ArchiveToggleIcon = visible ? Archive : RestoreFromTrash
  const archiveToggleColor = visible ? "primary" : "secondary"
  const archiveToggleClassName = visible ? classes.archiveButton : classes.restoreButton
  const destroy: MouseEventHandler = (e) => {
    e.stopPropagation() // do not navigate to the single-invoice view
    setShowDestroyConfirmation(true)
  }
  return (
    <Gh right>
      <Confirm
        open={showDestroyConfirmation}
        onConfirm={(e) => {
          e.stopPropagation() // do not navigate to the single-invoice view
          setShowDestroyConfirmation(false)
          setShouldDestroy(true)
        }}
        onCancel={(e) => {
          e.stopPropagation() // do not navigate to the single-invoice view
          setShowDestroyConfirmation(false)
        }}
        title={"Delete invoice forever?"}
        warning
      >
        <span>Do you want to delete the invoice permanently?</span>
        <span />
      </Confirm>
      <div className={classes.slightlyWideButton}>
        <MailActionButton invoice={invoice} />
      </div>
      <div className={classes.slightlyWideButton}>
        <ContainedIconButton
          disabled={updating}
          wee
          className={archiveToggleClassName}
          color={archiveToggleColor}
          caption={archiveToggleCaption}
          onClick={archiveToggleAction}
        >
          <ArchiveToggleIcon />
        </ContainedIconButton>
      </div>
      <div className={classes.slightlyWideButton}>
        <ContainedIconButton
          disabled={updating}
          wee
          className={classes.danger}
          caption={"Destroy"}
          onClick={destroy}
        >
          <DeleteForever />
        </ContainedIconButton>
      </div>
    </Gh>
  )
}

const InvoiceActionBox: React.FunctionComponent = ({ children }) => {
  const classes = useStyles()
  return (
    <Card className={classes.invoiceActionBox} variant={"outlined"}>
      <CardContent>
        <Gv>{children}</Gv>
      </CardContent>
    </Card>
  )
}

const InvoicesPage: React.FunctionComponent = () => {
  const { goToRoute } = useLoadingRouterWithLoadingKey("from-invoices-page-to-reports-page")
  const [showArchived, setShowArchived] = useState(false)
  const viewRefForScrolling = useRef<HTMLSpanElement>(null)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    if (!process.browser) {
      return
    }
    const currentElement = viewRefForScrolling.current
    if (scrolled || !currentElement || window.location.hash !== "#view") {
      console.log("scroll vars:", { scrolled, hash: window.location.hash, currentElement })
      return
    }
    console.log("setting timeout to scroll")
    let dismounted = false
    setTimeout(() => {
      if (dismounted) {
        return
      }
      setScrolled(true)
      console.log("scrolling to element:", currentElement)
      try {
        (currentElement as { scrollIntoView: () => void }).scrollIntoView()
      } catch (e) {
        // this is a visual aid that is not strictly necessary
        console.log("could not scroll to element:", e)
      }
    }, 250)
    return () => {
      dismounted = true
    }
  }, [viewRefForScrolling, scrolled])

  const toggleShowArchived = () => {
    setShowArchived(!showArchived)
  }
  return (
    <Layout restricted={true}>
      <Gv>
        <Card>
          <CardContent>
            <Gv spacious>
              <Gh left>
                <Typography variant={"h6"}>&nbsp;&nbsp;Add Invoices</Typography>
              </Gh>
              <Gh>
                <InvoiceActionBox>
                  <Gv>
                    <Gh>
                      <Typography>Create multiple invoices for the past week.</Typography>
                    </Gh>
                    <Gh>
                      <Typography>Or any date range.</Typography>
                    </Gh>
                  </Gv>
                  <span />
                  <Gh>
                    <ContainedTextButton
                      color={"primary"}
                      onClick={() => goToRoute("/invoices/create-batch")}
                    >
                      New Batch
                    </ContainedTextButton>
                  </Gh>
                </InvoiceActionBox>
              </Gh>

              <Gh>
                <InvoiceActionBox>
                  <Gh>
                    <Typography>Create a report summarizing past invoices.</Typography>
                  </Gh>
                  <span />
                  <Gh>
                    <ContainedTextButton onClick={() => goToRoute("/reports")}>
                      Reports
                    </ContainedTextButton>
                  </Gh>
                </InvoiceActionBox>
              </Gh>

              <Gh>
                <InvoiceActionBox>
                  <Gh>
                    <Typography>Create a single invoice for a single client.</Typography>
                  </Gh>
                  <span />
                  <Gh>
                    <ContainedTextButton
                      color={"primary"}
                      onClick={() => goToRoute("/invoices/create")}
                    >
                      New Single
                    </ContainedTextButton>
                  </Gh>
                </InvoiceActionBox>
              </Gh>
            </Gv>
          </CardContent>
        </Card>
        <span ref={viewRefForScrolling} />
        <EntityView
          useStream={useInvoices}
          getEntities={getInvoices}
          fields={["name", "client"]}
          meta={InvoiceCompositeRenderMeta.create()}
          title={"Existing Invoices"}
          tableProps={{
            actionsComponent: InvoiceActions,
            filter: (i) => showArchived || !i.archived,
            filterComponent: function InvoiceFilter() {
              return (
                <FormControlLabel
                  labelPlacement={"start"}
                  control={<Switch checked={showArchived} onChange={toggleShowArchived} />}
                  label="Show Archived"
                />
              )
            },
          }}
        />
      </Gv>
    </Layout>
  )
}
export default InvoicesPage
