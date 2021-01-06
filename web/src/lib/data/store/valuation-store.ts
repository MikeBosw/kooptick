import { KtgResult } from "../../ktg/ktg"
import BookingValuation from "../../../entity/booking-valuation"
import { InvoiceValuation } from "../../../entity/invoice-valuation"
import { useBookingValuationStream, useCreateBookingValuation } from "../booking-valuation-ops"
import { useCreateInvoiceValuation, useInvoiceValuationStream } from "../invoice-valuation-ops"
import { useEffect, useState } from "react"
import { createInvoiceValuationDefaults } from "../../invoice/invoice-computation"
import { createBookingValuationDefault } from "../../invoice/booking-computation"
import Client from "../../../entity/client"
import { useClientStream, useCreateClientBookingValuation } from "../client-ops"
import { be } from "../../nulls"
import { createDefaultClientBookingValuation } from "../../invoice/client-computation"

const DEBUG = { invoice: false, booking: false }

type ValuationState = {
  mutating: boolean
  created: boolean
}

export const createValuationState = (): ValuationState => {
  return { mutating: false, created: false }
}

const MUTATION_STATE: {
  invoice: { disbursement: ValuationState; chargeback: ValuationState }
  booking: { default: ValuationState }
  byClientId: Map<string, ValuationState>
} = {
  invoice: {
    disbursement: createValuationState(),
    chargeback: createValuationState(),
  },
  booking: {
    default: createValuationState(),
  },
  byClientId: new Map(),
}

/**
 * ValuationStore exists simply to prevent valuation double-insertions of the default booking.
 *
 * It must be instantiated within a React component, once, at the top level.
 */
export class ValuationStore {
  useEnsureUniqueExists<T extends InvoiceValuation | BookingValuation>(
    kind: T extends InvoiceValuation ? "invoice" : "booking",
    tag: typeof kind extends "invoice" ? "disbursement" | "chargeback" : "booking",
    createTheOne: () => T,
    useValuationStream: () => KtgResult<Valuations<T>>,
    useInsertValuation: () => (valuation: T) => Promise<T>,
    isTheOne: (v: T) => boolean
  ): KtgResult<T> {
    const valuationStateParent = MUTATION_STATE[kind]
    let valuationState: ValuationState
    if (kind === "invoice") {
      valuationState = (valuationStateParent as {
        disbursement: ValuationState
        chargeback: ValuationState
      })[tag as "disbursement" | "chargeback"]
    } else {
      valuationState = (valuationStateParent as { default: ValuationState })["default"]
    }
    return useEnsureUniqueExists(
      kind,
      tag,
      createTheOne,
      useValuationStream,
      useInsertValuation,
      valuationState.mutating,
      (v) => (valuationState.mutating = v),
      valuationState.created,
      (v) => (valuationState.created = v),
      isTheOne
    )
  }

  getOrCreateBookingDefault(): KtgResult<BookingValuation> {
    return this.useEnsureUniqueExists(
      "booking",
      "booking",
      createBookingValuationDefault,
      useBookingValuationStream,
      useCreateBookingValuation,
      (b) => b.isDefault
    )
  }

  getOrCreateBookingValuationForClient(client: Client): KtgResult<BookingValuation> {
    if (!MUTATION_STATE.byClientId.has(client.id)) {
      MUTATION_STATE.byClientId.set(client.id, createValuationState())
    }
    const valuationState = be(MUTATION_STATE.byClientId.get(client.id))
    const {
      data: fallback,
      error: fallbackError,
      loading: fallbackLoading,
    } = this.getOrCreateBookingDefault()
    const useValuationStream = (): KtgResult<Valuations<BookingValuation>> => {
      const { data: clients, error: clientsError, loading: clientsLoading } = useClientStream()
      if (!clients || clientsLoading) {
        return { loading: true }
      }
      if (clientsError) {
        return { error: clientsError, loading: clientsLoading }
      }
      if (!fallback || fallbackLoading) {
        return { loading: true }
      }
      if (fallbackError) {
        return { error: fallbackError, loading: fallbackLoading }
      }
      const valuation = clients.bookingValuationByClientId.get(client.id)
      return { data: { valuations: valuation ? [valuation] : [] }, loading: false }
    }
    const createClientBookingValuation = useCreateClientBookingValuation()
    const createValuation = () => async (v: BookingValuation) =>
      await createClientBookingValuation(client, v)
    return useEnsureUniqueExists(
      "booking",
      `booking-valuation-for-client-${client.id}`,
      () => createDefaultClientBookingValuation(client, be(fallback)),
      useValuationStream,
      createValuation,
      valuationState.mutating,
      (v) => (valuationState.mutating = v),
      valuationState.created,
      (v) => (valuationState.created = v),
      () => true
    )
  }

  getOrCreateDisbursementDefault(): KtgResult<InvoiceValuation> {
    return this.useEnsureUniqueExists(
      "invoice",
      "disbursement",
      () => createInvoiceValuationDefaults().disbursement,
      useInvoiceValuationStream,
      useCreateInvoiceValuation,
      (v) => v.formula.direction === "disbursement"
    )
  }

  getOrCreateChargebackDefault(): KtgResult<InvoiceValuation> {
    return this.useEnsureUniqueExists(
      "invoice",
      "chargeback",
      () => createInvoiceValuationDefaults().chargeback,
      useInvoiceValuationStream,
      useCreateInvoiceValuation,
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

const useEnsureUniqueExists = <T extends InvoiceValuation | BookingValuation>(
  kind: T extends InvoiceValuation ? "invoice" : "booking",
  name: string,
  createTheOne: () => T,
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
      debug && console.log(`not creating default ${name} valuation because data is pending`)
      return
    }
    const currentDefault = data.valuations.find(isDefault)
    if (currentDefault) {
      debug && console.log(`found default ${name} valuation:`, currentDefault)
      if (!isEqual(currentDefault, defaultValuation)) {
        setDefaultValuation(currentDefault)
      }
      return
    }
    if (mutating) {
      debug && console.log(`not creating default ${name} valuation because that is underway`)
      return
    }
    if (created) {
      debug && console.log(`not creating default ${name} valuation because it was done already`)
      return
    }
    debug && console.log(`will create default ${name} valuation`)
    setMutating(true)
    insertValuation(createTheOne())
      .then((valuation) => {
        console.log(`created default ${name} valuation:`, valuation)
        setDefaultValuation(valuation)
        setCreated(true)
      })
      .catch((e) => {
        console.error(`could not create default ${name} valuation`, e)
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
