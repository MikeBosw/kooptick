import React, { MutableRefObject, useEffect, useState } from "react"
import { makeStyles } from "@material-ui/core/styles"
import InvoiceComposite from "../../entity/invoice-composite"
import { FormControl, FormHelperText, InputLabel, MenuItem, Select, Theme } from "@material-ui/core"
import InvoiceCompositeRenderMeta from "../entity-render/invoice-composite-render"
import { TextEntityFieldView } from "../entity-view/entity-field-view-round-3"
import { EntityField, EntityRendered } from "../../entity/entity"
import Gv from "../grid/gv"
import { be } from "../../lib/nulls"
import Gh from "../grid/gh"
import { useUpdateInvoice } from "../../lib/data/invoice-ops"
import { useValuationStore } from "../../lib/data/store/valuation-store-context"
import ContainedIconButton from "../contained-icon-button"
import { Edit } from "@material-ui/icons"
import { useRouter } from "next/router"
import { MANAGEMENT_RATE } from "../../lib/invoice/booking-computation"
import { KooptianFee } from "../../entity/booking-valuation"
import TextFieldAsLabel from "../text-field-as-label"
import Confirm from "../confirm/confirm"
import { useKooptianPrefs, useUpdateKooptianPrefs } from "../../lib/data/kooptian-ops"

const styles = (theme: Theme) => ({
  layout: {},
  textFieldMutable: {},
  textFieldSmallerText: {
    fontSize: theme.typography.body2.fontSize,
  },
  textFieldDate: {
    width: theme.spacing() * 10,
  },
  directionSelector: {
    fontSize: theme.typography.body2.fontSize,
  },
  directionFormControl: {
    left: theme.spacing() * 2,
  },
  menuItem: {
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
  const router = useRouter()
  const [isUpdating, setIsUpdating] = useState(false)
  const [isUpdatingDirection, setIsUpdatingDirection] = useState(false)
  const [invoice, setInvoice] = useState(entity)
  const [invoiceRendered, setInvoiceRendered] = useState(renderInvoice(entity))
  const valuationStore = useValuationStore()
  const { data: disbursement } = valuationStore.getOrCreateDisbursementDefault()
  const { data: chargeback } = valuationStore.getOrCreateChargebackDefault()
  const [valuation, setValuation] = useState(entity.valuation)
  const [triggerUpdate, setTriggerUpdate] = useState(false)
  const { data: prefs } = useKooptianPrefs()
  const updatePrefs = useUpdateKooptianPrefs()
  const [showEditManagementRateConfirmation, setShowEditManagementRateConfirmation] = useState(
    false
  )
  useEffect(() => {
    const interval = setInterval(() => {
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

  const updateInvoiceIfNecessary = () => {
    if (isUpdating) {
      return
    }
    if (!entity || !invoice) {
      return
    }
    const oldDirection = entity.valuation.formula.direction
    const newDirection = valuation.formula.direction
    const oldBookingValuationId = entity.defaultBookingValuation.id
    const newBookingValuationId = invoice.defaultBookingValuation.id
    if (
      entity.name === invoice.name &&
      oldDirection === newDirection &&
      oldBookingValuationId === newBookingValuationId
    ) {
      return
    }
    if (entity.name !== invoice.name) {
      console.log(`invoice name: ${entity.name} -> ${invoice.name}`)
    }
    if (oldBookingValuationId !== newBookingValuationId) {
      console.log(`invoice booking valuation: ${oldBookingValuationId} -> ${newBookingValuationId}`)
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
    }).finally(() => {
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
  const managementRate = (be(
    entity.defaultBookingValuation.namedFees.find((f) => f.getId() === MANAGEMENT_RATE)
  ) as KooptianFee).expression

  return (
    <Gh>
      <Confirm
        open={showEditManagementRateConfirmation}
        onConfirm={() => {
          router.push(`/clients/${invoice.client.id}#managementRate`).then()
          if (!prefs) {
            return
          }
          const newPrefs = { ...prefs }
          if (!newPrefs.views) {
            newPrefs.views = {
              invoiceEditor: { hasEverEditedManagementFee: true, hasEverEditedLogo: false },
            }
          } else {
            newPrefs.views.invoiceEditor.hasEverEditedManagementFee = true
          }
          updatePrefs(newPrefs).then()
        }}
        onCancel={() => setShowEditManagementRateConfirmation(false)}
        title={"Edit Management Rate"}
      >
        {`To edit the management rate for ${invoice.client.name}, you will be taken to the Manage
        Client page.`}
      </Confirm>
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
        />
        <span />
        <span />
        <Gh squish left>
          <TextFieldAsLabel value={`${Number(managementRate) * 100}%`} label={"Management Rate"} />
          <ContainedIconButton
            color={"secondary"}
            onClick={() => {
              if (prefs?.views?.invoiceEditor.hasEverEditedManagementFee) {
                router.push(`/clients/${invoice.client.id}#managementRate`).then()
              } else {
                setShowEditManagementRateConfirmation(true)
              }
            }}
            wee
          >
            <Edit fontSize={"small"} />
          </ContainedIconButton>
        </Gh>
        <span />
        <span />
        <FormControl className={classes.directionFormControl}>
          <InputLabel>Direction</InputLabel>
          <Select
            disabled={isUpdatingDirection}
            value={valuation.formula.direction}
            onChange={(e) => handleDirectionChange(`${e.target.value}`)}
            onBlur={updateInvoiceIfNecessary}
            className={classes.directionSelector}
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
