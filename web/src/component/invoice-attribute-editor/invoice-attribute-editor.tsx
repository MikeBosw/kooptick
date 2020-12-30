import React, { MutableRefObject, useEffect, useState } from "react"
import { makeStyles } from "@material-ui/core/styles"
import InvoiceComposite from "../../entity/invoice-composite"
import { Theme } from "@material-ui/core"
import InvoiceCompositeRenderMeta from "../entity-render/invoice-composite-render"
import {
  ImmutableEntityFieldView,
  TextEntityFieldView,
} from "../entity-view/entity-field-view-round-3"
import { EntityField, EntityRendered } from "../../entity/entity"
import Gv from "../grid/gv"
import { be } from "../../lib/nulls"
import Gh from "../grid/gh"
import { useUpdateInvoice } from "../../lib/data/invoice-ops"
import { useValuationStore } from "../../lib/data/store/valuation-store-context"

const styles = (theme: Theme) => ({
  layout: {},
  textFieldMutable: {},
  textFieldSmallerText: {
    fontSize: theme.typography.body2.fontSize,
  },
  textFieldDate: {
    width: theme.spacing() * 10,
  },
})

const useStyles = makeStyles(styles)

export const renderInvoice = (invoice: InvoiceComposite): EntityRendered<InvoiceComposite> => {
  const render = <F extends keyof InvoiceComposite & EntityField<InvoiceComposite>>(
    field: F,
    render?: (v: InvoiceComposite[F]) => string
  ) => {
    return render ? render(invoice[field]) : `${invoice[field]}`
  }
  return {
    name: render("name"),
    client: render("client", (v) => `${v.firstName} ${v.lastName}`),
  }
}

const InvoiceAttributeEditor: React.FunctionComponent<{
  entity: InvoiceComposite
  nameRef: MutableRefObject<HTMLInputElement | undefined>
}> = ({ entity, nameRef }) => {
  const meta = InvoiceCompositeRenderMeta.create()
  const updateInvoice = useUpdateInvoice()
  const [isUpdating, setIsUpdating] = useState(false)
  const [invoice, setInvoice] = useState(entity)
  const [invoiceRendered, setInvoiceRendered] = useState(renderInvoice(entity))
  const valuationStore = useValuationStore()
  const { data: disbursement } = valuationStore.getOrCreateDisbursementDefault()
  const { data: chargeback } = valuationStore.getOrCreateChargebackDefault()
  useEffect(() => {
    const interval = setInterval(() => {
      updateInvoiceIfNecessary()
    }, 2000)
    return () => clearInterval(interval)
  }, [isUpdating, entity, invoice])

  const updateInvoiceIfNecessary = () => {
    if (isUpdating) {
      return
    }
    if (!entity || !invoice) {
      return
    }
    if (entity.name === invoice.name) {
      return
    }
    console.log(`updating invoice name from ${entity.name} to ${invoice.name}`)
    setIsUpdating(true)
    updateInvoice(entity, { ...entity, name: invoice.name }).finally(() => setIsUpdating(false))
  }

  return (
    <Gh>
      <Gv>
        <ImmutableEntityFieldView meta={meta.fields.client} value={be(invoiceRendered.client)} />
        <TextEntityFieldView
          meta={meta.fields.name}
          value={invoice.name}
          // we ban double quotation marks because we're using them to refer to this value in the
          // invoice selector, which reads: Adding "Name of Invoice"
          setValue={(name) => setInvoice({ ...invoice, name: name.replaceAll("\"", "") })}
          valueRendered={be(invoiceRendered.name)}
          setValueRendered={(name) =>
            setInvoiceRendered({ ...invoiceRendered, name: name.replaceAll("\"", "") })
          }
          inputRef={nameRef}
          onBlur={updateInvoiceIfNecessary}
        />
      </Gv>
    </Gh>
  )
}

export default InvoiceAttributeEditor
