import { useState } from "react"
import { KtgResult } from "../../ktg/ktg"
import BookingValuation from "../../../entity/booking-valuation"
import { InvoiceValuation } from "../../../entity/invoice-valuation"
import {
  BookingValuations,
  useBookingValuationStream,
  useEnsureDefaultBookingValuation,
} from "../booking-valuation-ops"
import {
  InvoiceValuations,
  useEnsureDefaultInvoiceValuation,
  useInvoiceValuationStream,
} from "../invoice-valuation-ops"

type Valuations<T extends BookingValuation | InvoiceValuation> = T extends BookingValuation
  ? BookingValuations
  : InvoiceValuations

type ValuationState<T extends BookingValuation | InvoiceValuation> = {
  defaultValuation: KtgResult<T> | undefined
  setDefaultValuation: (v: KtgResult<T>) => void
  allValuations: KtgResult<Valuations<T>> | undefined
  setAllValuations: (v: KtgResult<Valuations<T>>) => void
}

export const createValuationState = <
  T extends BookingValuation | InvoiceValuation
>(): ValuationState<T> => {
  const [defaultValuation, setDefaultValuation] = useState<KtgResult<T>>()
  const [allValuations, setAllValuations] = useState<KtgResult<Valuations<T>>>()
  return { defaultValuation, setDefaultValuation, allValuations, setAllValuations }
}

/**
 * ValuationStore exists simply to prevent valuation double-subscriptions and double-mutations.
 *
 * It must be instantiated within a React component, once, at the top level.
 */
export class ValuationStore {
  private readonly state: {
    invoice: ValuationState<InvoiceValuation>
    booking: ValuationState<BookingValuation>
  }

  constructor() {
    this.state = { invoice: createValuationState(), booking: createValuationState() }
  }

  getForBookings(): KtgResult<BookingValuations> {
    const allValuations = useBookingValuationStream()
    this.state.booking.setAllValuations(allValuations)
    return allValuations
  }

  getForInvoices(): KtgResult<InvoiceValuations> {
    const allValuations = useInvoiceValuationStream()
    this.state.invoice.setAllValuations(allValuations)
    return allValuations
  }

  getOrCreateBookingDefault(): KtgResult<BookingValuation> {
    const defaultValuation = useEnsureDefaultBookingValuation(this.state.booking.defaultValuation)
    this.state.booking.setDefaultValuation(defaultValuation)
    return defaultValuation
  }

  getOrCreateInvoiceDefault(): KtgResult<InvoiceValuation> {
    const defaultValuation = useEnsureDefaultInvoiceValuation(this.state.invoice.defaultValuation)
    this.state.invoice.setDefaultValuation(defaultValuation)
    return defaultValuation
  }
}
