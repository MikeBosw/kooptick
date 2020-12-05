import { KtgResult } from "../../ktg/ktg"
import BookingValuation from "../../../entity/booking-valuation"
import { InvoiceValuation } from "../../../entity/invoice-valuation"
import { useBookingValuationStream, useInsertBookingValuation } from "../booking-valuation-ops"
import { useInsertInvoiceValuation, useInvoiceValuationStream } from "../invoice-valuation-ops"
import { useEffect, useState } from "react"
import { createInvoiceValuationDefaults } from "../../invoice/invoice-computation"
import { createBookingValuationDefault } from "../../invoice/booking-computation"

const DEBUG = { invoice: false, booking: false }

type ValuationState = {
  mutating: boolean
  created: boolean
}

export const createValuationState = (): ValuationState => {
  return { mutating: false, created: false }
}

const MUTATION_STATE = { invoice: createValuationState(), booking: createValuationState() }

/**
 * ValuationStore exists simply to prevent valuation double-insertions of the default booking.
 *
 * It must be instantiated within a React component, once, at the top level.
 */
export class ValuationStore {
  useEnsureDefaultExists<T extends InvoiceValuation | BookingValuation>(
    kind: T extends InvoiceValuation ? "invoice" : "booking",
    createDefault: () => T,
    useValuationStream: () => KtgResult<Valuations<T>>,
    useInsertValuation: () => (valuation: T) => Promise<T>,
    isDefault?: (v: T) => boolean
  ): KtgResult<T> {
    return useEnsureDefaultExists(
      kind,
      createDefault,
      useValuationStream,
      useInsertValuation,
      MUTATION_STATE[kind].mutating,
      (v) => (MUTATION_STATE[kind].mutating = v),
      MUTATION_STATE[kind].created,
      (v) => (MUTATION_STATE[kind].created = v),
      isDefault || ((v: T) => v.isDefault)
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

  getOrCreateDisbursementDefault(): KtgResult<InvoiceValuation> {
    return this.useEnsureDefaultExists(
      "invoice",
      () => createInvoiceValuationDefaults().disbursement,
      useInvoiceValuationStream,
      useInsertInvoiceValuation,
      (v) => v.formula.direction === "disbursement"
    )
  }

  getOrCreateChargebackDefault(): KtgResult<InvoiceValuation> {
    return this.useEnsureDefaultExists(
      "invoice",
      () => createInvoiceValuationDefaults().chargeback,
      useInvoiceValuationStream,
      useInsertInvoiceValuation,
      (v) => v.formula.direction === "chargeback"
    )
  }
}

type Valuations<T extends InvoiceValuation | BookingValuation> = {
  readonly valuations: readonly T[]
}

const isEqual = <T extends InvoiceValuation | BookingValuation>(
  v1: T,
  v2: T | undefined
): boolean => {
  if (!v2) {
    return false
  }
  const equal = JSON.stringify(v1) === JSON.stringify(v2)
  if (!equal && (v1.isDefault || v2.isDefault)) {
    console.log("default valuation was modified")
  }
  return equal
}

const useEnsureDefaultExists = <T extends InvoiceValuation | BookingValuation>(
  kind: T extends InvoiceValuation ? "invoice" : "booking",
  createDefault: () => T,
  useValuationStream: () => KtgResult<Valuations<T>>,
  useInsertValuation: () => (valuation: T) => Promise<T>,
  mutating: boolean,
  setMutating: (v: boolean) => void,
  created: boolean,
  setCreated: (v: boolean) => void,
  isDefault: (v: T) => boolean
): KtgResult<T> => {
  const debug = DEBUG[kind]
  const { data, error: readError, loading: readLoading } = useValuationStream()
  const insertValuation = useInsertValuation()
  const [writeError, setWriteError] = useState<Error>()
  const [defaultValuation, setDefaultValuation] = useState(data?.valuations.find(isDefault))
  useEffect(() => {
    if (
      readLoading ||
      readError ||
      !data ||
      data.valuations === null ||
      data.valuations === undefined
    ) {
      debug && console.log(`not creating default ${kind} valuation because data is pending`)
      return
    }
    const currentDefault = data.valuations.find(isDefault)
    if (currentDefault) {
      debug && console.log(`found default ${kind} valuation:`, currentDefault)
      if (!isEqual(currentDefault, defaultValuation)) {
        setDefaultValuation(currentDefault)
      }
      return
    }
    if (mutating) {
      debug && console.log(`not creating default ${kind} valuation because that is underway`)
      return
    }
    if (created) {
      debug && console.log(`not creating default ${kind} valuation because it was done already`)
      return
    }
    debug && console.log(`will create default ${kind} valuation`)
    setMutating(true)
    insertValuation(createDefault())
      .then((valuation) => {
        console.log(`created default ${kind} valuation:`, valuation)
        setDefaultValuation(valuation)
        setCreated(true)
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
