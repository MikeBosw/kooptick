import { KtgResult } from "../../ktg/ktg"
import BookingValuation from "../../../entity/booking-valuation"
import { InvoiceValuation } from "../../../entity/invoice-valuation"
import { useEnsureDefaultBookingValuation } from "../booking-valuation-ops"
import { useEnsureDefaultInvoiceValuation } from "../invoice-valuation-ops"

type ValuationState = {
  mutating: boolean
}

export const createValuationState = (): ValuationState => {
  return { mutating: false }
}

/**
 * ValuationStore exists simply to prevent valuation double-insertions of the default booking.
 *
 * It must be instantiated within a React component, once, at the top level.
 */
export class ValuationStore {
  private readonly state: {
    invoice: ValuationState
    booking: ValuationState
  }

  constructor() {
    this.state = { invoice: createValuationState(), booking: createValuationState() }
  }

  getOrCreateBookingDefault(): KtgResult<BookingValuation> {
    const defaultValuation = useEnsureDefaultBookingValuation(
      this.state.booking.mutating,
      () => (this.state.booking.mutating = false)
    )
    this.state.booking.mutating = true
    return defaultValuation
  }

  getOrCreateInvoiceDefault(): KtgResult<InvoiceValuation> {
    const defaultValuation = useEnsureDefaultInvoiceValuation(
      this.state.invoice.mutating,
      () => (this.state.invoice.mutating = false)
    )
    this.state.invoice.mutating = true
    return defaultValuation
  }
}
