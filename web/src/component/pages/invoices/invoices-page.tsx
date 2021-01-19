import React, { MouseEventHandler, useState } from "react"
import Layout from "../../layout"
import EntityView from "../../entity-view/entity-view"
import { useInvoices, useUpdateInvoice } from "../../../lib/data/invoice-ops"
import { getInvoices } from "../../../lib/ktg/ktg-invoice"
import InvoiceCompositeRenderMeta from "../../entity-render/invoice-composite-render"
import Gv from "../../grid/gv"
import { Archive, RestoreFromTrash } from "@material-ui/icons"
import ContainedIconButton from "../../contained-icon-button"

import { makeStyles } from "@material-ui/core/styles"
import { FormControlLabel, Switch, Theme } from "@material-ui/core"
import InvoiceComposite from "../../../entity/invoice-composite"
import ContainedTextButton from "../../contained-text-button"
import { useRouter } from "next/router"
import { useLoadingEffect } from "../../../lib/loading/loading-context"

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
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [showArchived, setShowArchived] = useState(false)
  useLoadingEffect("from-invoices-page-to-reports-page", isLoading, [isLoading])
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
            <ContainedTextButton
              onClick={() => {
                setIsLoading(true)
                router.push("/reports")
              }}
            >
              Reports
            </ContainedTextButton>
          }
          tableProps={{
            actionsComponent: InvoiceActions,
            filter: (i) => showArchived || !i.archived,
            filterComponent: function InvoiceFilter() {
              return (
                <FormControlLabel
                  labelPlacement={"start"}
                  control={<Switch checked={!showArchived} onChange={toggleShowArchived} />}
                  label="Hide Archived"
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
