import { KtgResult } from "../../ktg/ktg"
import BookingValuation from "../../../entity/booking-valuation"
import { InvoiceValuation } from "../../../entity/invoice-valuation"
import { useBookingValuationStream, useInsertBookingValuation } from "../booking-valuation-ops"
import { useInsertInvoiceValuation, useInvoiceValuationStream } from "../invoice-valuation-ops"
import { useEffect, useState } from "react"
import { createInvoiceValuationDefault } from "../../invoice/invoice-computation"
import { createBookingValuationDefault } from "../../invoice/booking-computation"

const DEBUG = !!process.env.DEBUG_VALUATION_STORE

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

  useEnsureDefaultExists<T extends InvoiceValuation | BookingValuation>(
    kind: T extends InvoiceValuation ? "invoice" : "booking",
    createDefault: () => T,
    useValuationStream: () => KtgResult<Valuations<T>>,
    useInsertValuation: () => (valuation: T) => Promise<T>
  ): KtgResult<T> {
    return useEnsureDefaultExists(
      kind,
      createDefault,
      useValuationStream,
      useInsertValuation,
      this.state[kind].mutating,
      (v) => (this.state[kind].mutating = v)
    )
  }

  getOrCreateBookingDefault(): KtgResult<BookingValuation> {
    return this.useEnsureDefaultExists(
      "booking",
      createBookingValuationDefault,
      useBookingValuationStream,
      useInsertBookingValuation
    )
  }

  getOrCreateInvoiceDefault(): KtgResult<InvoiceValuation> {
    return this.useEnsureDefaultExists(
      "invoice",
      createInvoiceValuationDefault,
      useInvoiceValuationStream,
      useInsertInvoiceValuation
    )
  }
}

type Valuations<T extends InvoiceValuation | BookingValuation> = {
  readonly valuations: readonly T[]
}

const useEnsureDefaultExists = <T extends InvoiceValuation | BookingValuation>(
  kind: T extends InvoiceValuation ? "invoice" : "booking",
  createDefault: () => T,
  useValuationStream: () => KtgResult<Valuations<T>>,
  useInsertValuation: () => (valuation: T) => Promise<T>,
  mutating: boolean,
  setMutating: (v: boolean) => void
): KtgResult<T> => {
  const { data, error: readError, loading: readLoading } = useValuationStream()
  const insertValuation = useInsertValuation()
  const [writeError, setWriteError] = useState<Error>()
  const [defaultValuation, setDefaultValuation] = useState(
    data?.valuations.find((b) => b.isDefault)
  )
  useEffect(() => {
    if (
      readLoading ||
      readError ||
      !data ||
      data.valuations === null ||
      data.valuations === undefined
    ) {
      DEBUG && console.log(`not creating default ${kind} valuation because data is pending`)
      return
    }
    const currentDefault = data.valuations.find((b) => b.isDefault)
    if (currentDefault) {
      DEBUG && console.log(`found default ${kind} valuation:`, currentDefault)
      if (currentDefault.id !== defaultValuation?.id) {
        setDefaultValuation(currentDefault)
      }
      return
    }
    if (mutating) {
      DEBUG && console.log(`not creating default ${kind} valuation because that is underway`)
      return
    }
    DEBUG && console.log(`will create default ${kind} valuation:`, defaultValuation)
    setMutating(true)
    insertValuation(createDefault())
      .then((valuation) => {
        console.log(`created default ${kind} valuation:`, valuation)
        setDefaultValuation(valuation)
      })
      .catch((e) => {
        console.error(`could not create default ${kind} valuation`, e)
        setWriteError(e)
      })
      .finally(() => setMutating(false))
  }, [data, readError, readLoading])
  const error: Error | undefined = readError || writeError
  if (error) {
    return { error, loading: readLoading }
  }
  if (readLoading || !defaultValuation) {
    return { loading: true }
  }
  return { data: defaultValuation, loading: false }
}
