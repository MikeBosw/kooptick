import React, { MouseEventHandler, useState } from "react"
import Layout from "../../layout"
import EntityView from "../../entity-view/entity-view"
import { useInvoices, useUpdateInvoice } from "../../../lib/data/invoice-ops"
import { getInvoices } from "../../../lib/ktg/ktg-invoice"
import InvoiceCompositeRenderMeta from "../../entity-render/invoice-composite-render"
import Gv from "../../grid/gv"
import { Archive, Delete, RestoreFromTrash } from "@material-ui/icons"
import ContainedIconButton from "../../contained-icon-button"

import { makeStyles } from "@material-ui/core/styles"
import { FormControlLabel, Switch, Theme } from "@material-ui/core"
import InvoiceComposite from "../../../entity/invoice-composite"

const useStyles = makeStyles((theme: Theme) => ({
  slightlyWideButton: {
    width: theme.spacing() * 6,
  },
}))

const InvoiceActions: React.FunctionComponent<{ entity: InvoiceComposite }> = ({
  entity: invoice,
}) => {
  const classes = useStyles()
  const updateInvoice = useUpdateInvoice()
  const [updating, setUpdating] = useState(false)
  const visible = !invoice.archived
  const caption = visible ? "Archive" : "Restore"
  const action: MouseEventHandler = (e) => {
    e.stopPropagation()
    setUpdating(true)
    updateInvoice(invoice, { ...invoice, archived: !invoice.archived }).finally(() =>
      setUpdating(false)
    )
  }
  const Icon = visible ? Archive : RestoreFromTrash
  const color = visible ? "primary" : "secondary"
  return (
    <div className={classes.slightlyWideButton}>
      <ContainedIconButton disabled={updating} wee color={color} caption={caption} onClick={action}>
        <Icon />
      </ContainedIconButton>
    </div>
  )
}

const InvoicesPage: React.FunctionComponent = () => {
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
          filter={(i) => showArchived || !i.archived}
          create
          tableProps={{
            actionsComponent: InvoiceActions,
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
