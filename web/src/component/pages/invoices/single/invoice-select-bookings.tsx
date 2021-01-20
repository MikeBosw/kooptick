import React, { useEffect, useState } from "react"
import { RealtyBookings, useRealtyStream } from "../../../../lib/data/realty-ops"
import { useInvoices, useUpdateInvoice } from "../../../../lib/data/invoice-ops"
import Booking from "../../../../entity/booking"
import { be } from "../../../../lib/nulls"
import { isReady } from "../../../../lib/ktg/ktg"
import Accordion from "@material-ui/core/Accordion"
import { AccordionDetails, AccordionSummary, TextField } from "@material-ui/core"
import EntitySelectByDate from "../../../entity-view/entity-select-by-date"
import BookingRenderMeta from "../../../entity-render/booking-render"
import stylez from "../../../../styles/Common.module.css"
import Arrays from "../../../../lib/arrays"
import Gv from "../../../grid/gv"
import { Autocomplete } from "@material-ui/lab"
import { getCleaningFeeCents } from "../../../../entity/realty-composite"
import { useKooptianPrefs } from "../../../../lib/data/kooptian-ops"
import { useValuationStore } from "../../../../lib/data/store/valuation-store-context"
import { asBooking, asBookingComposite } from "../../../../entity/booking-composite"
import BookingCompositeRenderMeta from "../../../entity-render/booking-composite-render"

Arrays.extend()

const InvoiceSelectBookings: React.FunctionComponent<{
  show: boolean
  onSave: () => void
  onCancel: () => void
  invoiceId: string
}> = ({ show, invoiceId, onSave, onCancel }) => {
  // we do want the latest realties and the latest bookings when we're selecting bookings to add.
  const realtyStream = useRealtyStream("AN_EXCEPTION_TO_THE_INVOICES_RULE")
  const invoiceStream = useInvoices()
  const updateInvoice = useUpdateInvoice()
  const invoiceMaybe = invoiceStream.data?.invoices.find((i) => i.id === invoiceId)
  const bookingMeta = BookingRenderMeta.create()
  const bookingCompositeMeta = BookingCompositeRenderMeta.create()
  const persistedSelection = invoiceMaybe?.bookings.map((b) => asBooking(b, bookingMeta)) || []
  const [selection, setSelection] = useState<readonly Booking[]>(persistedSelection)
  const [shouldSave, setShouldSave] = useState(false)
  const [realtyBookings, setRealtyBookings] = useState<RealtyBookings>()
  const { data: prefs } = useKooptianPrefs()
  const valuationStore = useValuationStore()
  const { data: defaultValuation } = valuationStore.getOrCreateBookingDefault()
  const defaultRealtyBookings = realtyStream.data?.realties
    .filter((r) => r.client?.id === invoiceMaybe?.client.id)
    .first()
  const realtySelection = realtyBookings || defaultRealtyBookings
  useEffect(() => {
    if (!shouldSave) {
      return
    }
    const newBookingIds = new Set<string>(selection.map((b) => b.id))
    const bookings = invoice.bookings.concat(
      be(realtySelection)
        .bookings.filter((b) => newBookingIds.has(b.id))
        .map((b) =>
          asBookingComposite(
            {
              booking: b,
              valuation: be(defaultValuation),
              context: {
                cleaningFeeCents:
                  getCleaningFeeCents(be(realtySelection).realty) ||
                  be(prefs).realties.cleaningFeeCents,
                managementRate:
                  invoice.client.vendorManagementRate || be(prefs).clients.managementRate,
              },
              realty: be(realtySelection).realty,
            },
            bookingCompositeMeta
          )
        )
    )
    updateInvoice(invoice, {
      ...invoice,
      bookings,
    }).finally(() => {
      setShouldSave(false)
      onSave()
    })
  }, [shouldSave])

  if (
    !isReady(realtyStream) ||
    !isReady(invoiceStream) ||
    !invoiceMaybe ||
    !defaultRealtyBookings ||
    !realtySelection ||
    !prefs ||
    !defaultValuation
  ) {
    console.log("not ready:", {
      realtyStream,
      invoiceStream,
      invoiceMaybe,
      defaultRealtyBookings,
      realtySelection,
      prefs,
      defaultValuation,
    })
    return <span />
  }
  const invoice = be(invoiceMaybe)
  const onSaveClick = (selection: readonly Booking[]) => {
    setSelection(selection)
    setShouldSave(true)
  }
  const onCancelClick = () => {
    onCancel()
  }
  const bookings = realtySelection.bookings.filter((b) => {
    // this view is for selecting new bookings to add, not toggling existing ones
    return persistedSelection.map((b) => b.id).indexOf(b.id) < 0
  })
  const realtiesBelonging = realtyStream.data.realties.filter(
    (r) => r.client?.id === invoice.client.id
  )
  return (
    <Accordion elevation={0} expanded={show}>
      <AccordionSummary className={stylez.zero} />
      <AccordionDetails>
        <Gv>
          {realtiesBelonging.length > 1 && (
            <Autocomplete
              renderInput={(props) => (
                <TextField {...props} label={"Property"} variant={"outlined"} />
              )}
              options={[...realtiesBelonging]}
              getOptionLabel={(r) => r.realty.name}
              getOptionSelected={(r) => r.realty.id === realtySelection.realty.id}
              blurOnSelect
              value={realtySelection}
              onChange={(_, value) => setRealtyBookings(value)}
              disableClearable
            />
          )}
          <EntitySelectByDate
            meta={BookingRenderMeta.builder()
              .withRender("status", (s) => (s.toLowerCase().startsWith("cancel") ? "Canceled" : ""))
              .withHeader("status", () => " ")
              .build()}
            fields={["range", "guest", "status"]}
            entities={bookings}
            onSave={onSaveClick}
            onCancel={onCancelClick}
            isSaving={shouldSave}
            verb={persistedSelection.length ? "add" : "include"}
            obscured={!show}
          />
        </Gv>
      </AccordionDetails>
    </Accordion>
  )
}

export default InvoiceSelectBookings
