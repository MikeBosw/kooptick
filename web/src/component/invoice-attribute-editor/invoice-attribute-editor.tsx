import React, { MutableRefObject, useEffect, useState } from "react"
import makeStyles from "@mui/styles/makeStyles"
import InvoiceComposite from "../../entity/invoice-composite"
import { FormControl, FormHelperText, InputLabel, MenuItem, Select, Theme } from "@mui/material"
import InvoiceCompositeRenderMeta from "../entity-render/invoice-composite-render"
import { TextEntityFieldView } from "../entity-view/entity-field-view-round-3"
import { EntityField, EntityRendered } from "../../entity/entity"
import Gv from "../grid/gv"
import { be } from "../../lib/nulls"
import Gh from "../grid/gh"
import { useInvoices, useUpdateInvoice } from "../../lib/data/invoice-ops"
import { useValuationStore } from "../../lib/data/store/valuation-store-context"
import ManagementRateEditorGotcha from "../booking-valuation/management-rate-editor-gotcha"

const styles = (theme: Theme) => ({
  layout: {},
  textFieldMutable: {},
  textFieldSmallerText: {
    fontSize: theme.typography.body2.fontSize,
  },
  textFieldDate: {
    width: theme.spacing(10),
  },
  directionSelector: {
    fontSize: theme.typography.body2.fontSize,
  },
  directionFormControl: {
    left: theme.spacing(2.5),
  },
  menuItem: {
    fontSize: theme.typography.body2.fontSize,
  },
  announcementText: {
    fontSize: theme.typography.pxToRem(18),
    color: theme.palette.text.secondary,
  },
  announcementHelperText: {
    color: theme.palette.text.primary,
    fontSize: theme.typography.body2.fontSize,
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
  const classes = useStyles()
  const meta = InvoiceCompositeRenderMeta.create()
  const updateInvoice = useUpdateInvoice()
  const [isUpdating, setIsUpdating] = useState(false)
  const [isUpdatingDirection, setIsUpdatingDirection] = useState(false)
  const [invoice, setInvoice] = useState(entity)
  const [invoiceRendered, setInvoiceRendered] = useState(renderInvoice(entity))
  const valuationStore = useValuationStore()
  const { data: disbursement } = valuationStore.getOrCreateDisbursementDefault()
  const { data: chargeback } = valuationStore.getOrCreateChargebackDefault()
  const [valuation, setValuation] = useState(entity.valuation)
  const [triggerUpdate, setTriggerUpdate] = useState(false)
  useEffect(() => {
    const interval = setInterval(() => {
      if (typeof updateInvoiceIfNecessary !== "function") {
        // no clue how this happens but it has been happening
        return
      }
      updateInvoiceIfNecessary()
    }, 2000)
    return () => clearInterval(interval)
  }, [isUpdating, isUpdatingDirection, entity, invoice, valuation])
  useEffect(() => {
    if (!triggerUpdate) {
      return
    }
    const timeout = setTimeout(() => updateInvoiceIfNecessary(), 0)
    setTriggerUpdate(false)
    return () => clearTimeout(timeout)
  }, [isUpdating, isUpdatingDirection, entity, invoice, valuation])
  const { data: invoices } = useInvoices()
  if (!invoices) {
    return <span />
  }
  const names = new Set(invoices.invoices.filter((i) => i.id !== invoice.id).map((i) => i.name))
  const updateInvoiceIfNecessary = () => {
    if (isUpdating) {
      return
    }
    if (!entity || !invoice) {
      return
    }
    const oldDirection = entity.valuation.formula.direction
    const newDirection = valuation.formula.direction
    if (entity.name === invoice.name && oldDirection === newDirection) {
      return
    }
    if (entity.name !== invoice.name) {
      console.log(`invoice name: ${entity.name} -> ${invoice.name}`)
    }
    if (oldDirection !== newDirection) {
      console.log(`invoice direction: ${oldDirection} -> ${newDirection}`)
      setIsUpdatingDirection(true)
    }
    setIsUpdating(true)
    updateInvoice(entity, {
      ...entity,
      name: invoice.name,
      valuation,
    })
      .catch((e) => {
        console.error("rolled back update(s) due to an error", e)
        nameRef?.current?.blur()
        setInvoice(entity)
        setInvoiceRendered(renderInvoice(entity))
        setValuation(entity.valuation)
      })
      .finally(() => {
        setIsUpdating(false)
        setIsUpdatingDirection(false)
      })
  }
  const handleDirectionChange = (value?: string) => {
    if (value !== "disbursement" && value !== "chargeback") {
      return
    }
    if (!disbursement || !chargeback) {
      return
    }
    setValuation(value === "disbursement" ? disbursement : chargeback)
    setTriggerUpdate(true)
  }
  return (
    <Gh>
      <Gv>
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
          getValueError={(v) => (names.has(v) ? "This name is in use." : undefined)}
        />
        <ManagementRateEditorGotcha client={entity.client} />
        <span />
        <span />
        <FormControl className={classes.directionFormControl}>
          <InputLabel
            style={{ color: "rgba(0, 0, 0, 0.54)", transform: "translate(0, 1.5px) scale(0.75)" }}
          >
            Direction
          </InputLabel>
          <Select
            disabled={isUpdatingDirection}
            value={valuation.formula.direction}
            onChange={(e) => handleDirectionChange(`${e.target.value}`)}
            onBlur={updateInvoiceIfNecessary}
            className={classes.directionSelector}
            variant={"standard"}
            fullWidth
          >
            <MenuItem className={classes.menuItem} value={"disbursement"}>
              Disbursement
            </MenuItem>
            <MenuItem className={classes.menuItem} value={"chargeback"}>
              Chargeback
            </MenuItem>
          </Select>
          <FormHelperText>
            {valuation.formula.direction === "disbursement"
              ? "I owe profits to the client."
              : "The client owes me profits."}
          </FormHelperText>
        </FormControl>
      </Gv>
    </Gh>
  )
}

export default InvoiceAttributeEditor
