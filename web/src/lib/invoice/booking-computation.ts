import Booking, {
  AIRBNB_HOST_SERVICE_FEE,
  HasBookingFields,
  SYNTHETIC_MYSTERY_FEE,
} from "../../entity/booking"
import BookingValuation, {
  BookingFeeInit,
  BookingNamedFee,
  BookingValuationContext,
  BookingValuationFormula,
  BookingValuationFormulaHydrated,
  createBookingFee,
  KooptianFee,
} from "../../entity/booking-valuation"
import { AlertError } from "../alerts/alerts"
import Maths from "../math/maths"
import JsonSafe from "../json-safe"
import { be, beOrElse } from "../nulls"
import { toSentenceCase } from "../text/text"
import Arrays from "../arrays"
import BookingComposite from "../../entity/booking-composite"
import { AUTH0_BYPASS } from "../auth/auth-dev"
import { getCleaningFeeCents } from "../../entity/realty-composite"
import { KooptianPrefs } from "../../entity/kooptian-prefs"
import Client from "../../entity/client"
import Realty from "../../entity/realty"

Arrays.extend()

// Be very careful when changing the values of these constants. They are referenced by Kooptians'
// existing formulas, which reside in the database and don't know about your refactoring. Anytime
// the business logic itself is changed in this file, bump the CURRENT_CODE_VERSION and gate the
// changes behind it.

export const CURRENT_CODE_VERSION = 1

/** What the guest paid minus cleaning & deposit. SOMETIMES includes taxes or platform fee. */
export const GUEST_PAYMENT_GIVE_OR_TAKE = "booking_cost"
/** How much of the guest payment should go to a cleaning person. The Kooptian receives this. */
export const CLEANING_FEE = "cleaning_fee"
/** How much of the guest payment belongs to the government. The Kooptian receives this. */
export const TAXES = "taxes"
/** The total payment as reported by Hostfully, which is not the real payout amount according to
 * Mike in the case of Airbnb, but apparently is the real payout amount in the case of VRBO. */
export const TOTAL = "total"
/** The subtotal payment as reported by Hostfully, which I believe reflects the real payout amount
 * in the case of Airbnb minus the cleaning fee. Not sure what it represents in the case of VRBO. */
export const SUBTOTAL = "subtotal"
/** How much of the guest's payment went to a platform. This never reaches the Kooptian. */
export const PLATFORM_FEE_PAID = "platform_fee_paid"
/** How much remains to be paid to the platform for this booking. */
export const PLATFORM_FEE_OWED = "platform_fee"
/** How much got paid directly to the Kooptian. */
export const PAYOUT = "payout"
export const MANAGEMENT_RATE = "management_rate"
export const MANAGEMENT_FEE = "management_fee"

const isVrbo = (booking: Booking) => {
  return booking.feeCentsByName.get("taxAmount") !== 0
}

export const createComputationContext = (
  client: Client,
  realty: Realty,
  prefs: KooptianPrefs,
  booking: Booking,
  codeVersion: number
): BookingValuationContext => {
  getCleaningFeeCents(realty) || prefs.realties.cleaningFeeCents
  return {
    managementRate: beOrElse(client.vendorManagementRate, prefs.clients.managementRate),
    cleaningFeeCents: beOrElse(realty.vendorCleaningFeeCents, prefs.realties.cleaningFeeCents),
    platformFeeRate: codeVersion >= 1 ? (isVrbo(booking) ? 0.03 : 0) : 0,
  }
}

/**
 * How much $ the platform sent to the Kooptian (or client, in the case of chargeback invoicing).
 * Note that VRBO tax payments pass through to the Kooptian (or client), unlike Airbnb.
 * Note that Airbnb platform fees are paid by the guest, included in GUEST_PAYMENT_GIVE_OR_TAKE, and
 * taken out before reaching the Kooptian, whereas the VRBO platform fees are not paid by the guest,
 * are not included in GUEST_PAYMENT_GIVE_OR_TAKE, and get paid after the fact.
 */
const PAYOUT_FORMULA = `${GUEST_PAYMENT_GIVE_OR_TAKE} - ${PLATFORM_FEE_PAID} + ${CLEANING_FEE}`

/**
 * How much of the payout should go to the client. The platform fee is excluded because the payout
 * never includes it. The payout *does* include taxes.
 */
const CLIENT_NET_INCOME_FORMULA = `${PAYOUT} - ${CLEANING_FEE} - ${MANAGEMENT_FEE} - ${TAXES} - ${PLATFORM_FEE_OWED}`

/**
 * How much to charge the client for managing this booking. The payout amount includes cleaning fee
 * and taxes, but not the platform fee.
 */
const MANAGEMENT_FEE_FORMULA = `(${PAYOUT} - ${CLEANING_FEE} - ${TAXES} - ${PLATFORM_FEE_OWED}) * ${MANAGEMENT_RATE}`

const roundToTwoDecimals = (n: number): number => {
  return Math.round(n * 100) / 100.0
}

const getManagementRateAsFee = (v: BookingValuation): KooptianFee => {
  return be(v.namedFees.find((f) => f.getId() === MANAGEMENT_RATE)) as KooptianFee
}

/** Use this only when the user is actively editing a valuation in memory. The management rate in
 * practice always comes from valuation context, not from the value defined in the valuation. */
export const getInMemoryManagementRate = (v: BookingValuation): number => {
  return Number(getManagementRateAsFee(v).expression)
}

const getCleaningFeeAsFee = (v: BookingValuation): KooptianFee => {
  return be(v.namedFees.find((f) => f.getId() === CLEANING_FEE)) as KooptianFee
}

/** Use this only when the user is actively editing a valuation in memory. The cleaning fee in
 * practice always comes from valuation context, not from the value defined in the valuation. */
export const getInMemoryCleaningFeeCents = (v: BookingValuation): number => {
  return Number(getCleaningFeeAsFee(v).expression) * 100
}

type BookingNamedFees = readonly BookingNamedFee[]

if (typeof window !== "undefined" && AUTH0_BYPASS) {
  const global = window as { Maths?: unknown }
  global.Maths = Maths
}

const evaluateOrZero = (expression: string, scope: { [p: string]: number }) => {
  try {
    return Maths.evaluate(expression, scope)
  } catch (e) {
    console.log(`error evaluating ${expression}; scope was: ${JsonSafe.stringify(scope)}`, e)
    return 0
  }
}

type BookingValuationParam = keyof Pick<
  BookingValuation,
  "id" | "isDefault" | "netIncome" | "namedFees"
>

type BookingValuationArgs = { [K in BookingValuationParam]?: BookingValuation[K] }

export const bookingValuationsDoSameThing = (
  a: BookingValuation,
  b: BookingValuation,
  booking: BookingComposite
): boolean => {
  if (a.netIncome.expression !== b.netIncome.expression) {
    return false
  }
  const feesA = [...a.namedFees].sortStable((x, y) => x.getId().localeCompare(y.getId()))
  const feesB = [...b.namedFees].sortStable((x, y) => x.getId().localeCompare(y.getId()))
  if (feesA.length !== feesB.length) {
    return false
  }
  return feesA
    .map((x, index) => [x, feesB[index]])
    .every(([x, y]) => {
      if (x.kind !== y.kind) {
        return false
      }
      if (x.description !== y.description) {
        return false
      }
      if (x.kind === "fee-kooptian" && y.kind === "fee-kooptian") {
        if (x.expression !== y.expression) {
          return false
        }
      }
      return (
        a.computeFeeCents(x.getId(), booking, booking.context) ===
        b.computeFeeCents(y.getId(), booking, booking.context)
      )
    })
}

/** placeholder is no longer used and should be removed */
export const bookingValuationCopy = (
  valuation: BookingValuation,
  args: BookingValuationArgs,
  skipValidation?: boolean | "skipValidation" | "doNotSkipValidation",
  placeholder?: "placeholder"
): BookingValuation => {
  function getArg<K extends BookingValuationParam>(k: K): BookingValuation[K] {
    return beOrElse(args[k] as BookingValuation[K] | undefined, valuation[k])
  }
  return new BookingValuationImpl(
    getArg("isDefault"),
    getArg("id"),
    { ...getArg("netIncome") },
    getArg("namedFees").map((f) => ({ ...f })),
    skipValidation === true || skipValidation === "skipValidation",
    placeholder ? "placeholder" : "non-placeholder"
  )
}

/** What the guest paid, including the platform's fee. */
export const computeGuestPaymentCents = (booking: HasBookingFields): number => {
  return (
    booking.guestPaymentCentsImaginary - (booking.feeCentsByName.get(SYNTHETIC_MYSTERY_FEE) || 0)
  )
}

/** What Airbnb paid the Kooptian. In other words: what the guest paid, minus the Airbnb fee. */
export const computePayoutCents = (
  booking: HasBookingFields,
  valuation: BookingValuation,
  ctx: BookingValuationContext
): number => valuation.computeFeeCents(PAYOUT, booking, ctx) || 0

export const computeNetFeeCents = (
  booking: HasBookingFields,
  valuation: BookingValuation,
  ctx: BookingValuationContext
): number => {
  return computePayoutCents(booking, valuation, ctx) - valuation.computeIncomeCents(booking, ctx)
}

const normalizeFeeName = (nameRaw: string): string => {
  const spaceAsUnderscore = nameRaw
    .replaceAll("'s", "")
    .replaceAll(" ", "_")
    .replaceAll(/_+/g, "_")
    .replaceAll(/[^a-zA-Z0-9_]/g, "")

  if (spaceAsUnderscore.indexOf("_") < 0) {
    return spaceAsUnderscore
      .split(/\.?(?=[A-Z])/)
      .join("_")
      .toLowerCase()
  }

  return spaceAsUnderscore
    .split("_")
    .map((s) => s.toLowerCase())
    .reduce((a, b) => a + "_" + b)
}

const findFeeInBooking = (
  booking: HasBookingFields,
  feeId: string,
  codeVersion: number
): { name: string; cents: number } | undefined => {
  if (codeVersion < 1) {
    return undefined
  }
  const found = Array.from(booking.feeCentsByName.entries()).find(
    ([name]) => normalizeFeeName(name) === feeId
  )
  if (!found) {
    return undefined
  }
  const [name, cents] = found
  return { name, cents }
}

class BookingValuationImpl implements BookingValuation {
  // We would run into bugs here if/when they ever changed a fee field's var name and there were
  // other fees whose expressions referenced that fee.
  private static readonly validated = new Set<string>()

  public readonly id: string
  public readonly netIncome: BookingValuationFormulaHydrated
  public readonly namedFees: BookingNamedFees
  public readonly isDefault: boolean
  public readonly isPlaceholder: boolean

  constructor(
    isDefault: boolean,
    id: string,
    netIncome: BookingValuationFormula,
    namedFees: BookingNamedFees,
    skipValidation: boolean,
    placeholding: "placeholder" | "non-placeholder"
  ) {
    if (!skipValidation) {
      const validationKey = JSON.stringify([netIncome, namedFees])
      if (!BookingValuationImpl.validated.has(validationKey)) {
        const description = isDefault ? "default-booking-valuation" : id
        BookingValuationImpl.validateNamedFields(description, namedFees)
        BookingValuationImpl.validateFormulas(description, netIncome, namedFees)
        BookingValuationImpl.validated.add(validationKey)
      }
    }
    this.id = id
    this.netIncome = {
      expression: netIncome.expression.trim().toLowerCase(),
      codeVersion: netIncome.codeVersion || 0,
    }
    this.namedFees = namedFees.map((f) => ({ ...f }))
    this.isDefault = isDefault
    this.isPlaceholder = placeholding === "placeholder"
  }

  private static validateNamedFields(description: string, namedFees: BookingNamedFees) {
    if (new Set(namedFees.map((f) => f.getId())).size !== namedFees.length) {
      throw new AlertError(
        `invalid booking valuation: ${description}`,
        `one or more duplicate kooptian fee names: ${JsonSafe.stringify(namedFees)}`
      )
    }
    if (namedFees.find((f) => f.getId() === GUEST_PAYMENT_GIVE_OR_TAKE)) {
      throw new AlertError(
        `invalid booking valuation: ${description}`,
        `field name "${GUEST_PAYMENT_GIVE_OR_TAKE}" is forbidden: ${JsonSafe.stringify(namedFees)}`
      )
    }
  }

  private static validateFormulas(
    description: string,
    netIncomeFormula: BookingValuationFormula,
    namedFees: BookingNamedFees
  ) {
    const scope: { [k in string]: 0 } = {}
    scope[GUEST_PAYMENT_GIVE_OR_TAKE] = 0
    namedFees.filter((f) => f.kind === "fee-vendor").forEach((f) => (scope[be(f).getId()] = 0))
    namedFees.forEach((f) => {
      if (f.kind !== "fee-kooptian") {
        return
      }
      try {
        scope[f.getId()] = Maths.evaluate(f.expression, scope)
      } catch (e) {
        const error = e instanceof Error ? e : new Error(`non-Error was thrown: ${e}`)
        console.log(
          `mathjs error message for fee ${f.displayName} was:`,
          error.message,
          "netIncome:",
          JsonSafe.stringify(netIncomeFormula),
          "namedFees:",
          JsonSafe.stringify(namedFees)
        )
        throw new AlertError(
          `invalid booking valuation: ${description}`,
          `formula for fee "${f.getId()}" is invalid: ${f.expression}; 
          scope: ${JsonSafe.stringify(scope)}; error: ${error.message}`,
          error
        )
      }
    })
    try {
      Maths.evaluate(netIncomeFormula.expression, scope)
    } catch (e) {
      const error = e instanceof Error ? e : new Error(`non-Error was thrown: ${e}`)
      console.log(
        "mathjs error message for netIncomeFormula was:",
        error.message,
        "netIncome:",
        JsonSafe.stringify(netIncomeFormula),
        "namedFees:",
        JsonSafe.stringify(namedFees)
      )
      throw new AlertError(
        `invalid booking valuation: ${description}`,
        `net income formula is invalid: ${netIncomeFormula.expression}; 
        scope: ${JsonSafe.stringify(scope)}; error: ${error.message}`,
        error
      )
    }
  }

  computeIncomeCents(booking: HasBookingFields, ctx: BookingValuationContext): number {
    const scope = this.computeFieldScope("apply-overrides", booking, ctx)
    return evaluateOrZero(this.netIncome.expression, scope) * 100
  }

  computeFeeCents(
    feeId: string,
    booking: HasBookingFields,
    ctx: BookingValuationContext
  ): number | undefined {
    const normalizedFee = this.namedFees.find((f) => f.getId() === feeId)
    const arbitraryFee = findFeeInBooking(booking, feeId, this.netIncome.codeVersion)
    if (!normalizedFee && !arbitraryFee) {
      return undefined
    }
    const scope = this.computeFieldScope("apply-overrides", booking, ctx)
    return evaluateOrZero(feeId, scope) * 100
  }

  computeFeeCentsNoOverride(
    feeId: string,
    booking: HasBookingFields,
    ctx: BookingValuationContext
  ): number | undefined {
    const normalizedFee = this.namedFees.find((f) => f.getId() === feeId)
    const arbitraryFee = findFeeInBooking(booking, feeId, this.netIncome.codeVersion)
    if (!normalizedFee && !arbitraryFee) {
      return undefined
    }
    const scope = this.computeFieldScope("ignore-overrides", booking, ctx)
    return evaluateOrZero(feeId, scope) * 100
  }

  computeFieldScope(
    overrides: "apply-overrides" | "ignore-overrides",
    booking?: HasBookingFields,
    context?: BookingValuationContext
  ): { [k in string]: number } {
    const scope: { [k in string]: number } = {}
    scope[GUEST_PAYMENT_GIVE_OR_TAKE] = booking ? computeGuestPaymentCents(booking) / 100 : 0
    const applyOverrides = overrides === "apply-overrides"
    this.namedFees.forEach((f) => {
      if (f.overrideValue === undefined || !applyOverrides) {
        return
      }
      scope[f.getId()] = f.overrideValue
    })
    this.namedFees.forEach((f) => {
      if (f.kind !== "fee-vendor" || (f.overrideValue !== undefined && applyOverrides)) {
        return
      }
      scope[f.getId()] = (booking?.feeCentsByName.get(f.vendorFeeName) || 0) / 100.0
    })
    if (this.netIncome.codeVersion >= 1) {
      booking?.feeCentsByName?.forEach((amount, nameRaw) => {
        const name = normalizeFeeName(nameRaw)
        if (scope[name] !== undefined) {
          return
        }
        scope[name] = roundToTwoDecimals(amount / 100.0)
      })
    }
    function compute(formula: BookingValuationFormula): number {
      return evaluateOrZero(formula.expression, scope)
    }
    this.namedFees.forEach((f) => {
      if (f.kind !== "fee-kooptian" || (f.overrideValue !== undefined && applyOverrides)) {
        return
      }
      if (f.getId() === CLEANING_FEE && context?.cleaningFeeCents !== undefined) {
        scope[f.getId()] = context.cleaningFeeCents / 100
        return
      }
      if (f.getId() === MANAGEMENT_RATE && context?.managementRate !== undefined) {
        scope[f.getId()] = context.managementRate
        return
      }
      scope[f.getId()] = compute(f)
    })
    return scope
  }

  toString(): string {
    const scope = this.computeFieldScope("apply-overrides")
    const expression = Maths.parse(this.netIncome.expression, scope)
    const symbols = expression.filter((node) => node.isSymbolNode)
    let rawString = expression.toString()
    symbols.forEach((s) => {
      const fee = this.namedFees.find((f) => f.getId() === s.name)
      let name: string
      if (!fee) {
        name = `${toSentenceCase(be(s.name))}`
      } else {
        name = `${fee.kind === "fee-vendor" ? fee.vendorFeeName : fee.displayName}`
      }
      rawString = rawString.replaceAll(be(s.name), name)
    })
    return `${rawString}`
  }

  withNewFee(details: BookingFeeInit): BookingValuation {
    const newFee = createBookingFee(details)
    const conflict = this.namedFees.find((f) => f.getId() === newFee.getId())
    if (conflict) {
      throw new AlertError(
        "duplicate fee name",
        `a fee called "${conflict.displayName}" already exists.`
      )
    }
    return bookingValuationCopy(this, { namedFees: [...this.namedFees, newFee] })
  }

  withoutFee(fee: BookingNamedFee): BookingValuation {
    try {
      return bookingValuationCopy(this, { namedFees: this.namedFees.filter((f) => f !== fee) })
    } catch (e) {
      throw new AlertError(
        "cannot delete fee used by income formula",
        "Cannot delete this fee because your Booking Income formula uses it."
      )
    }
  }

  withFeeOverride(fee: BookingNamedFee, update: { value: number | undefined }): BookingValuation {
    return bookingValuationCopy(this, {
      netIncome: { expression: this.netIncome.expression },
      namedFees: this.namedFees
        .map((f) =>
          createBookingFee({
            ...f,
            overrideValue: f.getId() === fee.getId() ? update.value : f.overrideValue,
          })
        )
        .map((f) => createBookingFee({ ...f })),
    })
  }

  withRevisedFee(
    fee: KooptianFee,
    update: { amount: string; displayName?: string }
  ): BookingValuation {
    const newFee = createBookingFee({
      ...fee,
      displayName: update.displayName || fee.displayName,
      expression: update.amount,
    })
    if (newFee.getId() !== fee.getId()) {
      if (this.namedFees.find((f) => f.getId() === newFee.getId())) {
        throw new AlertError(
          "two fees cannot share the same name",
          `Invalid name: "${fee.displayName}."\nA fee with this name already exists.`
        )
      }
    }
    return bookingValuationCopy(this, {
      netIncome: { expression: this.netIncome.expression.replaceAll(fee.getId(), newFee.getId()) },
      namedFees: this.namedFees
        .map((f) => (f.getId() !== fee.getId() ? f : newFee))
        .map((f) => {
          if (f.getId() === fee.getId()) {
            return f
          }
          if (f.kind !== "fee-kooptian") {
            return f
          }
          return createBookingFee({
            ...f,
            expression: f.expression.replaceAll(fee.getId(), newFee.getId()),
          })
        }),
    })
  }
}

export const reifyBookingValuation = (
  isDefault: boolean,
  id: string,
  netIncomeFormula: BookingValuationFormula,
  namedFeeFormulas: BookingNamedFees,
  validation: "validate" | "skipValidation",
  placeholding: "placeholder" | "non-placeholder"
): BookingValuation => {
  return new BookingValuationImpl(
    isDefault,
    id,
    netIncomeFormula,
    namedFeeFormulas,
    validation === "skipValidation",
    placeholding
  )
}

export const createBookingValuationDefault: () => BookingValuation = () =>
  new BookingValuationImpl(
    true,
    "",
    { expression: CLIENT_NET_INCOME_FORMULA, codeVersion: CURRENT_CODE_VERSION },
    [
      createBookingFee({
        kind: "fee-kooptian",
        displayName: "Cleaning Fee",
        expression: "125",
        description: "cleaning fee paid by guest",
        indelible: true,
        valueFormat: "dollar",
        cannotRename: true,
        overridable: true,
      }),
      createBookingFee({
        kind: "fee-kooptian",
        displayName: "Management Rate",
        expression: "0.2",
        description: "the rate you charge clients",
        indelible: true,
        omitFromIncomeExplanation: true,
        valueFormat: "percentage",
        cannotRename: true,
      }),
      {
        ...createBookingFee({
          kind: "fee-kooptian",
          displayName: "Platform Fee Paid",
          // Nothing intelligent here, for now just use Airbnb fee as the platform fee paid, since
          // it appears to be the only platform to behave this way.
          expression: "airbnb_fee",
          description: "Platform fee paid by guest, if any",
          omitFromIncomeExplanation: true,
          indelible: true,
          cannotRename: true,
          uneditable: true,
          valueFormat: "dollar",
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-kooptian",
          displayName: "Platform Fee",
          expression: "platform_fee_rate * total",
          description: "platform service fee owed, if any",
          indelible: true,
          cannotRename: true,
          uneditable: true,
          valueFormat: "dollar",
          overridable: true,
        }),
      },
      createBookingFee({
        kind: "fee-kooptian",
        displayName: toSentenceCase(PAYOUT),
        expression: PAYOUT_FORMULA,
        description: "the payout amount",
        advanced: true,
        valueFormat: "dollar",
        overridable: true,
      }),
      createBookingFee({
        kind: "fee-kooptian",
        displayName: "Management Fee",
        expression: MANAGEMENT_FEE_FORMULA,
        description: MANAGEMENT_FEE_FORMULA,
        uneditable: true,
        valueFormat: "dollar",
      }),
      {
        ...createBookingFee({
          kind: "fee-vendor",
          displayName: "Airbnb Fee",
          vendorFeeName: AIRBNB_HOST_SERVICE_FEE,
          description: "Airbnb's service fee, if any",
          advanced: true,
          valueFormat: "dollar",
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-vendor",
          displayName: toSentenceCase(TAXES),
          vendorFeeName: "taxAmount",
          description: "taxes included in payout, if any",
          advanced: false,
          valueFormat: "dollar",
          overridable: true,
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-vendor",
          displayName: toSentenceCase(TOTAL),
          vendorFeeName: "total",
          description: "\"total\" as reported by Hostfully",
          advanced: false,
          valueFormat: "dollar",
          overridable: true,
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-vendor",
          displayName: toSentenceCase(SUBTOTAL),
          vendorFeeName: "subTotal",
          description: "\"subtotal\" as reported by Hostfully",
          advanced: false,
          valueFormat: "dollar",
          overridable: true,
        }),
      },
    ],
    true,
    "non-placeholder"
  )

export const getOverridableBookingFees = (
  valuation: BookingValuation,
  advanced?: boolean
): readonly BookingNamedFee[] =>
  [...valuation.namedFees].filter((f) => advanced || (!f.advanced && f.overridable))

/**
 * When the Kooptian overrides one (editable) fee, we don't want that affecting the other ones.
 * Copy over their existing values into override (hard-coded, constant) values.
 */
export const cloneValuationForOverriding = (
  b: BookingComposite,
  valuationId: string
): BookingValuation => {
  return bookingValuationCopy(b.valuation, { id: valuationId, isDefault: false })
}
