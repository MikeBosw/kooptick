import React, { MouseEventHandler, useEffect, useState } from "react"
import Layout from "../../layout"
import EntityView from "../../entity-view/entity-view"
import { useInvoices, useUpdateInvoice } from "../../../lib/data/invoice-ops"
import { getInvoices } from "../../../lib/ktg/ktg-invoice"
import InvoiceCompositeRenderMeta from "../../entity-render/invoice-composite-render"
import Gv from "../../grid/gv"
import { Archive, DeleteForever, RestoreFromTrash } from "@material-ui/icons"
import ContainedIconButton from "../../contained-icon-button"

import { makeStyles } from "@material-ui/core/styles"
import { FormControlLabel, Switch, Theme } from "@material-ui/core"
import InvoiceComposite from "../../../entity/invoice-composite"
import ContainedTextButton from "../../contained-text-button"
import { useLoadingRouter } from "../../../lib/route/loading-router"
import Gh from "../../grid/gh"
import Confirm from "../../confirm/confirm"

const useStyles = makeStyles((theme: Theme) => ({
  slightlyWideButton: {
    width: theme.spacing() * 6,
  },
  danger: {
    backgroundColor: "black",
  },
}))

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
  const caption = visible ? "Archive" : "Restore"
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
  const action: MouseEventHandler = (e) => {
    e.stopPropagation()
    setShouldToggleArchival(true)
  }
  const Icon = visible ? Archive : RestoreFromTrash
  const color = visible ? "primary" : "secondary"
  const destroy: MouseEventHandler = (e) => {
    e.stopPropagation()
    setShowDestroyConfirmation(true)
  }
  return (
    <Gh right>
      <Confirm
        open={showDestroyConfirmation}
        onConfirm={(e) => {
          e.stopPropagation()
          setShowDestroyConfirmation(false)
          setShouldDestroy(true)
        }}
        onCancel={(e) => {
          e.stopPropagation()
          setShowDestroyConfirmation(false)
        }}
        title={"Delete invoice forever?"}
        warning
      >
        <span>This action cannot be undone.</span>
        <span>Deletion is common, but just to confirm...</span>
        <span>Do you want to delete the invoice permanently?</span>
      </Confirm>
      <div className={classes.slightlyWideButton}>
        <ContainedIconButton
          disabled={updating}
          wee
          color={color}
          caption={caption}
          onClick={action}
        >
          <Icon />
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

const InvoicesPage: React.FunctionComponent = () => {
  const { goToRoute } = useLoadingRouter("from-invoices-page-to-reports-page")
  const [showArchived, setShowArchived] = useState(false)
  const toggleShowArchived = () => {
    setShowArchived(!showArchived)
  }
  return (
    <Layout restricted={true}>
      <Gv>
        <EntityView
          useStream={useInvoices}
          getEntities={getInvoices}
          fields={["name", "client"]}
          meta={InvoiceCompositeRenderMeta.create()}
          create
          allowEmptyTable
          groupActions={
            <ContainedTextButton onClick={() => goToRoute("/reports")}>Reports</ContainedTextButton>
          }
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
