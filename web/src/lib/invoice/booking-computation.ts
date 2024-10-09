import Booking, {
  AIRBNB_HOST_SERVICE_FEE,
  HasBookingFields,
  isCancellation,
  isCancellationBelowV5,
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
  RentalPlatform,
} from "../../entity/booking-valuation"
import { alerter, AlertError } from "../alerts/alerts"
import Maths from "../math/maths"
import JsonSafe from "../json-safe"
import { be, beOrElse } from "../nulls"
import { toSentenceCase } from "../text/text"
import Arrays from "../arrays"
import BookingComposite from "../../entity/booking-composite"
import { KooptianPrefs } from "../../entity/kooptian-prefs"
import Client from "../../entity/client"
import Realty from "../../entity/realty"
import { AUTH0_BYPASS } from "../auth/auth-dev"

Arrays.extend()

// Be very careful when changing the values of these constants. They are referenced by Kooptians'
// existing formulas, which reside in the database and don't know about your refactoring. Anytime
// the business logic itself is changed in this file, bump the CURRENT_CODE_VERSION and gate the
// changes behind it.

export const CURRENT_CODE_VERSION = 11

export const VRBO_AND_DIRECT_PROCESSING_FEE_RATE_LTE_7 = 0.03
export const VRBO_AND_DIRECT_PROCESSING_FEE_RATE_GTE_8 = 0.035
export const VRBO_PLATFORM_FEE_RATE_LTE_10 = 0.05
export const VRBO_PLATFORM_FEE_RATE_GTE_11 = 0.1
export const BOOKING_DOT_COM_PLATFORM_FEE_RATE = 0.15
export const HVMI_PLATFORM_FEE_RATE = 0.15
export const HVMI_PROCESSING_FEE_RATE = 0.03
export const WHIMSTAY_PLATFORM_FEE_RATE = 0.03
/** The platform fee charged by people who use Hostfully to book. */
export const DIRECT_PLATFORM_FEE_RATE = 0

/** What Airbnb charged. Due to legacy code we sometimes only know the absolute value of this fee,
 * whereas REGULATORY_AND_PLATFORM_FEES, which includes the Airbnb fee, respects the sign. */
export const AIRBNB_FEE = "airbnb_fee"
/** What Marriot charged (and withheld) and kept for itself. */
export const HVMI_PLATFORM_FEE = "hvmi_fee"
/** What Marriot withheld to cover the cost of payment processing. */
export const HVMI_PAYMENT_PROCESSOR_FEE = "hvmi_payment_processor_fee"
/** What Whimstay charged (and withheld) and kept for itself. */
export const WHIMSTAY_PLATFORM_FEE = "whimstay_platform_fee"
/** What the client (landlord) charged for the booking, not including cleaning or deposit. */
export const JUST_THE_RENT = "booking_cost"
/** How much of the guest payment should go to a cleaning person. The Kooptian receives this. */
export const CLEANING_FEE = "cleaning_fee"
/** Redundant cleaning fee to be deducted from HVMI-reported bookings. */
export const REDUNDANT_CLEANING_FEE = "redundant_cleaning_fee"
/** How much of the guest payment paid for the cleaning person's taxes. */
export const CLEANING_FEE_TAX = "cleaning_fee_tax"
/** How much of the guest payment should be remitted to the government. Received by the Kooptian. */
export const TAXES_OWED = "taxes"
/** Big roll-up of taxes, platform, and payment processor fees, to keep it simple for the clients
 * (property owners). */
export const TAXES_AND_MIDDLEMAN_FEES = "taxes_and_middleman_fees"
/** The total payment as reported by Hostfully, which is purportedly not the real payout amount
 * in the case of Airbnb, but apparently *is* the real payout amount in the case of VRBO. */
export const GUEST_PAYMENT = "guest_payment"
/** The subtotal payment as reported by Hostfully, which I believe reflects the real payout amount
 * in the case of Airbnb minus the cleaning fee. Not sure what it represents in the case of VRBO. */
export const SUBTOTAL = "subtotal"
/** The rate that the payment processor will charge the Kooptian for this booking. */
export const PROCESSING_FEE_RATE = "processing_fee_rate"
/** The rate that the rental platform will charge the Kooptian for this booking. */
export const PLATFORM_FEE_RATE = "platform_fee_rate"
/** The rate that the rental platform charged and already withheld for this booking. */
export const PLATFORM_FEE_RATE_PAID = "platform_fee_rate_paid"
/** The rate that the rental platform already withheld to cover the cost of payment processing. */
export const PROCESSING_FEE_RATE_PAID = "processing_fee_rate_paid"
/** How much remains to be paid to the payment processor for this booking. */
export const PROCESSING_FEE_OWED = "processing_fee_owed"
/** How much remains to be paid to the platform for this booking. */
export const PLATFORM_FEE_OWED = "platform_fee_owed"
/** How much of the guest's payment was kept by the platform, i.e., excluded from the payout. */
export const WITHHELD_BY_PLATFORM = "withheld_by_platform"
/** 1 if Airbnb, 0 if not. Affects whether we think the platform withheld fees prior to payout. */
export const AIRBNB_TOGGLE = "ifAirbnbThen1Else0"
/** 1 if HVMI, 0 if not. Affects whether we think the platform withheld fees prior to payout. */
export const HVMI_TOGGLE = "ifHvmiThen1Else0"
/** 1 if Whimstay, 0 if not. Affects whether we think the platform withheld fees prior to payout. */
export const WHIMSTAY_TOGGLE = "ifWhimstayThen1Else0"
/** 1 if this cleaning taxes should be counted (the default). 0 if otherwise. */
export const CLEANING_TAXES_TOGGLE = "ifCleaningTaxesThen1Else0"
/** How much got paid directly to the Kooptian. */
export const PAYOUT = "payout"
export const EXPENSES = "expenses"
export const MANAGEMENT_RATE = "management_rate"
export const TAXES_SANS_CLEANING = "taxes_sans_cleaning"
export const HVMI_TAXES = "hvmi_taxes"
export const MANAGEMENT_FEE = "management_fee"
// Sum of all fees paid by the guest other than cleaning and the deposit. Whether these fees are withheld by the
// platform or passed along to us depends on the platform. Hostfully is NOT aware of debts - fees that need to be paid
// back to service providers. This is why PROCESSING_FEE_OWED and PLATFORM_FEE_OWED are separate. In the case of a VRBO
// booking from Mike, for example, this term includes:
//  City's Neighborhood Housing Improvement Fund,
//  Residential STR Fee,
//  Hotel Occupancy Privilege Tax,
//  Insurance Fee
//  New Vrbo Listing Discount <-- (rare)
const MISC_FEES_UNADJUSTED = "regulatory_and_platform_fees"
// Notes on the change from unadjusted to adjusted: old valuation formulas will still include the old
// "regulatory_and_platform_fees" term where the new valuation formulas now include the "misc_fees_adjusted" term.
// As such, it is not necessary to gate the change in expression behind a code version.
const MISC_FEES_ADJUSTED = "misc_fees"
const INSURANCE_FEE = "insurance_fee" // seems to be specific to Booking.com for now
// This term gets naively included in REGULATORY_AND_PLATFORM_FEES by Jooptick but should be excluded entirely. It is
// already accounted for by all the other terms (the guest payment, the VRBO fee, etc.).
const NEW_VRBO_LISTING_DISCOUNT = "new_vrbo_listing_discount"
/** Used to display taxes + regulatory_and_platform_fees in one bucket in the invoice PDFs. Also for QuickBooks. */
const TAXES_FOR_PDF_AND_REPORTS = "taxes_for_pdf"

// We don't include this in the booking valuation formula by default because it's not used by the UX
// and I see some performance issues that may be related to computation of fees.
export const taxesFeeForPdfAndQuickBooks = (_codeVersion: number) => {
  const TAXES_FOR_PDF_AND_REPORTS_FORMULA_LTE_10 = `(${TAXES_OWED} + ${MISC_FEES_UNADJUSTED} - ${NEW_VRBO_LISTING_DISCOUNT}) - (${AIRBNB_TOGGLE} * (${TAXES_OWED} + ${MISC_FEES_UNADJUSTED}  - ${NEW_VRBO_LISTING_DISCOUNT}))`
  // TODO: we aren't seeing cleaning fee in the pdf, it's getting rolled up into "Taxes"
  const TAXES_FOR_PDF_AND_REPORTS_FORMULA_GTE_11 = `(${TAXES_FOR_PDF_AND_REPORTS_FORMULA_LTE_10})`
  return createBookingFee({
    kind: "fee-kooptian",
    displayName: "Taxes",
    id: TAXES_FOR_PDF_AND_REPORTS,
    expression:
      _codeVersion >= 11
        ? TAXES_FOR_PDF_AND_REPORTS_FORMULA_GTE_11
        : TAXES_FOR_PDF_AND_REPORTS_FORMULA_LTE_10,
    description: "Regulatory and platform fees paid by the guest, if any.",
    overridable: true,
    omitFromIncomeExplanation: true,
    omitFromClientExplanation: true,
    indelible: true,
    valueFormat: "dollar",
    mustShowInPdfIfNonZero: true,
  })
}

export const withTaxesFeeForPdfAndQuickBooks = (
  valuation: BookingValuation,
  taxesFee: BookingNamedFee
): BookingValuation =>
  (valuation.netIncome.codeVersion || 0) >= 4 ? valuation.withNewFee(taxesFee) : valuation

function getFeeCentsByNameImpl(codeVersion: number, booking: HasBookingFields) {
  return codeVersion >= 10 ? booking.feeCentsByNameSigned : booking.feeCentsByNameAbs
}

const isNonAirbnb = (booking: HasBookingFields, codeVersion: number) => {
  const feeCentsByName = getFeeCentsByNameImpl(codeVersion, booking)
  return (feeCentsByName.get("taxAmount") || 0) !== 0
}

export const getPlatform = (booking: HasBookingFields, codeVersion: number): RentalPlatform => {
  const platform = getPlatformFromNormalField(booking, codeVersion)
  if (codeVersion >= 7 && (platform === "Hostfully" || platform === "Other / Non-Airbnb")) {
    if (booking.notes && booking.notes.toLowerCase().indexOf("whimstay") >= 0) {
      // Lord knows why, but this appears in the notes. It's not entered by Mike, it's coming from
      // Hostfully or from some interaction between Hostfully and Whimstay.
      return "Whimstay"
    }
  }
  return platform
}

const getPlatformFromNormalField = (
  booking: HasBookingFields,
  codeVersion: number
): RentalPlatform => {
  const known: Record<string, RentalPlatform> = {
    AIRBNB_BLOCK_IMPORT: "airbnb",
    DIRECT_AIRBNB: "airbnb",
    DIRECT_BOOKINGDOTCOM: "Booking.com",
    DIRECT_GOOGLE: "Google",
    DIRECT_HOMEAWAY: "vrbo",
    DIRECT_HOMETOGO: "Home To Go",
    DIRECT_HVMI: "Marriott",
    IMPORT_AIRBNB: "airbnb",
    IMPORT_HOMEAWAY: "vrbo",
    IMPORT_OTHER_PROVIDER: "Other / Non-Airbnb",
    IMPORT_TRIPADVISOR: "Tripadviser",
    IMPORT_VRBO: "vrbo",
    ORBIRENTAL_API: "Hostfully",
    ORBIRENTAL_FORM: "Hostfully",
    ORBIRENTAL_LINKED: "Hostfully",
    ORBIRENTAL_WIDGET: "Hostfully",
  }
  const found = known[booking.platform]
  if (found !== undefined) {
    return found
  }
  if (booking.platform.toLowerCase().indexOf("airbnb") >= 0) {
    return "airbnb"
  } else if (
    booking.platform.toLowerCase().indexOf("vrbo") ||
    booking.platform.toLowerCase().indexOf("homeaway") >= 0
  ) {
    return "vrbo"
  } else if (
    booking.platform.toLowerCase().indexOf("trip advisor") >= 0 ||
    booking.platform.toLowerCase().indexOf("tripadvisor") >= 0
  ) {
    return "Tripadviser"
  } else if (booking.platform.toLowerCase().indexOf("google") >= 0) {
    return "Google"
  } else if (
    booking.platform.toLowerCase().indexOf("hvmi") >= 0 ||
    booking.platform.toLowerCase().indexOf("marriott") >= 0
  ) {
    return "Marriott"
  } else if (booking.platform.toLowerCase().indexOf("hometogo") >= 0) {
    return "Home To Go"
  } else if (booking.platform.toLowerCase().indexOf("bookingdotcom") >= 0) {
    return "Booking.com"
  } else if (codeVersion >= 6 && booking.platform.toLowerCase().indexOf("orbirental") >= 0) {
    return "Hostfully"
  } else if (codeVersion >= 7 && booking.platform.toLowerCase().indexOf("whimstay") >= 0) {
    // in the hopes that someday they bump Whimstay up to a first-class platform instead of
    // marooning them in the notes field
    return "Whimstay"
  } else {
    if (isNonAirbnb(booking, codeVersion)) {
      return "Other / Non-Airbnb"
    } else {
      return "airbnb"
    }
  }
}

export const createComputationContext = (
  client: Client,
  realty: Realty,
  prefs: KooptianPrefs,
  booking: Booking,
  codeVersion: number
): BookingValuationContext => {
  const feeCentsByName = getFeeCentsByNameImpl(codeVersion, booking)
  const bookingCleaningFeeCents = feeCentsByName.get("cleaningFeeNetAmount") // post-tax
  const nonBookingCleaningFeeCents = beOrElse(
    realty.vendorCleaningFeeCents,
    prefs.realties.cleaningFeeCents
  )
  let cleaningFeeCents: number
  if (codeVersion >= 4) {
    cleaningFeeCents = (codeVersion >= 5 ? isCancellation(booking) : isCancellationBelowV5(booking))
      ? 0
      : beOrElse(bookingCleaningFeeCents, nonBookingCleaningFeeCents)
  } else if (codeVersion >= 1) {
    cleaningFeeCents = beOrElse(bookingCleaningFeeCents, nonBookingCleaningFeeCents)
  } else {
    cleaningFeeCents = nonBookingCleaningFeeCents
  }
  let platform: RentalPlatform
  if (codeVersion >= 5) {
    platform = getPlatform(booking, codeVersion)
  } else {
    platform = isNonAirbnb(booking, codeVersion) ? "vrbo" : "airbnb"
  }
  const managementRate = beOrElse(client.vendorManagementRate, prefs.clients.managementRate)
  return {
    managementRate,
    cleaningFeeCents,
    platform,
  }
}

/**
 * How much money the platform sent to the Kooptian (or, in the case of chargeback, the Kooptian's
 * client). For the sake of not having to add "or, in the case of chargeback" everywhere in this
 * documentation, we assume that it's a non-chargeback invoice --- the Kooptian receives the payout.
 */
const PAYOUT_FORMULA = `${GUEST_PAYMENT} - ${WITHHELD_BY_PLATFORM}`

/** How much gets taken out of the payout before splitting up between Kooptian and client. This pool
 * is what goes to the cleaning person, the government, the rental platform, the payment processor,
 * and whichever other middlemen there may be. For reasons that escape me, the Airbnb fee has to
 * get dealt with specially, despite the WITHHELD_BY_PLATFORM term in the TAXES_AND_PLATFORM_FEES
 * expression. (That term is also used by PAYOUT_FORMULA, so beware when fiddling). */
const EXPENSES_FORMULA = `${CLEANING_FEE} + ${TAXES_OWED} + ${PROCESSING_FEE_OWED} + 
   ${PLATFORM_FEE_OWED} + (${MISC_FEES_ADJUSTED} - ${WITHHELD_BY_PLATFORM}) + 
   abs(${AIRBNB_FEE}) + ${HVMI_PLATFORM_FEE} + ${HVMI_PAYMENT_PROCESSOR_FEE} + ${WHIMSTAY_PLATFORM_FEE}`

/**
 * How much of the payout should go to the client. The platform fee is excluded because the payout
 * never includes it. The payout *does* include taxes.
 */
const CLIENT_NET_INCOME_FORMULA = `${PAYOUT} - ${EXPENSES} - ${MANAGEMENT_FEE}`

/**
 * How much to charge the client for managing this booking. The payout amount includes cleaning fee
 * and taxes, but not the platform fee.
 */
const MANAGEMENT_FEE_FORMULA = `(${PAYOUT} - ${EXPENSES}) * ${MANAGEMENT_RATE}`

/** What Hostfully appears to use to compute TOTAL. */
const SUBTOTAL_FORMULA = `${GUEST_PAYMENT} - ${CLEANING_FEE} - ${MISC_FEES_ADJUSTED} - ${CLEANING_FEE_TAX}`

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

type BookingValuationArgs = {
  [K in BookingValuationParam]?: BookingValuation[K]
} & { netIncome?: BookingValuationFormula & { codeVersion: number } }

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

  const copy = new BookingValuationImpl(
    getArg("isDefault"),
    getArg("id"),
    { ...getArg("netIncome") },
    getArg("namedFees").map((f) => ({ ...f })),
    skipValidation === true || skipValidation === "skipValidation",
    placeholder ? "placeholder" : "non-placeholder"
  )
  const oldCodeVersion = valuation.netIncome.codeVersion
  const newCodeVersion = copy.netIncome.codeVersion
  if (newCodeVersion !== oldCodeVersion) {
    const direction = newCodeVersion <= (oldCodeVersion || 0) ? "downgraded" : "upgraded"
    alerter().sendToAdmin(
      `code version ${direction} on cloned ${
        valuation.isDefault ? "default" : "non-default"
      } booking valuation`,
      `valuation id = ${valuation.id}, version went from ${oldCodeVersion} to ${newCodeVersion}`,
      direction === "downgraded" ? "error" : "warning",
      {
        args,
        old: valuation.netIncome,
        new: { ...getArg("netIncome") },
      }
    )
  }
  return copy
}

/** What the guest paid (money that left their bank account), minus cleaning and deposit. */
export const computeGuestPaymentCents = (booking: HasBookingFields, number: number): number => {
  const feeCentsByName = getFeeCentsByNameImpl(number, booking)
  return booking.guestPaymentCentsImaginary - (feeCentsByName.get(SYNTHETIC_MYSTERY_FEE) || 0)
}

/** What the guest paid, minus anything that got withheld by the platform en route. */
export const computePayoutCents = (
  booking: HasBookingFields,
  valuation: BookingValuation,
  ctx: BookingValuationContext
): number => valuation.computeFeeCents(PAYOUT, booking, ctx) || 0

/** All fees that were charged to the client (the host), excluding management fee. */
export const computeExpensesCents = (
  booking: HasBookingFields,
  valuation: BookingValuation,
  ctx: BookingValuationContext
): number => valuation.computeFeeCents(EXPENSES, booking, ctx) || 0

/** All fees that were charged to the client (the host), including management fees. */
export const computeNetFeeCents = (
  booking: HasBookingFields,
  valuation: BookingValuation,
  ctx: BookingValuationContext
): number => {
  return computePayoutCents(booking, valuation, ctx) - valuation.computeIncomeCents(booking, ctx)
}

/** What the client (the host) gets to keep. */
export const computeIncomeCents = (
  booking: HasBookingFields,
  valuation: BookingValuation,
  ctx: BookingValuationContext
): number => {
  return valuation.computeIncomeCents(booking, ctx)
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
    .reduce((a, b) => a + "_" + b, "")
}

const findFeeInBooking = (
  booking: HasBookingFields,
  feeId: string,
  codeVersion: number
): { name: string; cents: number } | undefined => {
  if (codeVersion < 1) {
    return undefined
  }
  const feeCentsByName = getFeeCentsByNameImpl(codeVersion, booking)
  const found = Array.from(feeCentsByName.entries()).find(
    ([name]) => normalizeFeeName(name) === feeId
  )
  if (!found) {
    return undefined
  }
  const [name, cents] = found
  return { name, cents }
}

const keyOf = ({
  booking,
  context,
  overrides,
}: {
  booking?: HasBookingFields
  context?: BookingValuationContext
  overrides: "apply-overrides" | "ignore-overrides"
}): string =>
  `${overrides}-${context?.platform}-cfc${context?.cleaningFeeCents}-mr${context?.managementRate}-${booking?.id}-${booking?.revision}`

class BookingValuationImpl implements BookingValuation {
  // We would run into bugs here if/when they ever changed a fee field's var name and there were
  // other fees whose expressions referenced that fee.
  private static readonly validated = new Set<string>()

  public readonly id: string
  public readonly netIncome: BookingValuationFormulaHydrated
  public readonly namedFees: BookingNamedFees
  public readonly isDefault: boolean
  public readonly isPlaceholder: boolean
  private readonly scopeCache = new Map<string, Record<string, number>>()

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
    if (namedFees.find((f) => f.getId() === JUST_THE_RENT)) {
      throw new AlertError(
        `invalid booking valuation: ${description}`,
        `field name "${JUST_THE_RENT}" is forbidden: ${JsonSafe.stringify(namedFees)}`
      )
    }
  }

  private static validateFormulas(
    description: string,
    netIncomeFormula: BookingValuationFormula,
    namedFees: BookingNamedFees
  ) {
    const scope: Record<string, number> = {}
    scope[JUST_THE_RENT] = 0
    namedFees.filter((f) => f.kind === "fee-vendor").forEach((f) => (scope[be(f).getId()] = 0))
    if (netIncomeFormula.codeVersion || 0 <= 10) {
      scope[NEW_VRBO_LISTING_DISCOUNT] = 0
    } else if (scope[NEW_VRBO_LISTING_DISCOUNT] === undefined) {
      scope[NEW_VRBO_LISTING_DISCOUNT] = 0
    }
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

  computeExpression(expression: string, booking: HasBookingFields, ctx: BookingValuationContext) {
    const scope = this.computeFieldScope("apply-overrides", booking, ctx)
    return evaluateOrZero(expression, scope) * 100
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
  ): Record<string, number> {
    if (!overrides) {
      // this happens with manual testing
      throw new Error("must specify either apply-overrides or ignore-overrides as first param")
    }
    const key: string = keyOf({ overrides, booking, context })
    if (booking?.revision) {
      const cached = this.scopeCache.get(key)
      if (cached) {
        return cached
      }
    }
    // add eviction logic
    const scope: Record<string, number> = {}
    scope[JUST_THE_RENT] = booking
      ? computeGuestPaymentCents(booking, this.netIncome.codeVersion || 0) / 100
      : 0
    const applyOverrides = overrides === "apply-overrides"
    this.namedFees.forEach((f) => {
      if (f.overrideValue === undefined || !applyOverrides) {
        return
      }
      scope[f.getId()] = f.overrideValue
    })
    const feeCentsByName = booking && getFeeCentsByNameImpl(this.netIncome.codeVersion, booking)
    this.namedFees.forEach((f) => {
      if (f.kind !== "fee-vendor" || (f.overrideValue !== undefined && applyOverrides)) {
        return
      }
      scope[f.getId()] = (feeCentsByName?.get(f.vendorFeeName) || 0) / 100.0
    })
    if (this.netIncome.codeVersion >= 1) {
      feeCentsByName?.forEach((amount, nameRaw) => {
        const name = normalizeFeeName(nameRaw)
        if (scope[name] !== undefined) {
          return
        }
        if (this.netIncome.codeVersion >= 3) {
          scope[name] = amount / 100.0
        } else {
          scope[name] = roundToTwoDecimals(amount / 100.0)
        }
      })
    }
    if (this.netIncome.codeVersion <= 9) {
      scope[NEW_VRBO_LISTING_DISCOUNT] = 0
    } else if (scope[NEW_VRBO_LISTING_DISCOUNT] === undefined) {
      scope[NEW_VRBO_LISTING_DISCOUNT] = 0
    }

    function compute(formula: BookingValuationFormula): number {
      return evaluateOrZero(formula.expression, scope)
    }

    this.namedFees.forEach((f) => {
      if (f.kind !== "fee-kooptian" || (f.overrideValue !== undefined && applyOverrides)) {
        return
      }
      if (this.netIncome.codeVersion >= 7) {
        if (f.getId() === CLEANING_TAXES_TOGGLE) {
          if (context?.platform === "Whimstay") {
            scope[f.getId()] = 0
          } else {
            scope[f.getId()] = 1
          }
          return
        }
      }
      if (f.getId() === CLEANING_FEE && context?.cleaningFeeCents !== undefined) {
        scope[f.getId()] = context.cleaningFeeCents / 100
        return
      }
      if (f.getId() === MANAGEMENT_RATE && context?.managementRate !== undefined) {
        scope[f.getId()] = context.managementRate
        return
      }
      if (this.netIncome.codeVersion >= 1) {
        if (this.netIncome.codeVersion >= 11) {
          if (f.getId() === PLATFORM_FEE_RATE_PAID) {
            if (context?.platform === "Marriott") {
              scope[f.getId()] = HVMI_PLATFORM_FEE_RATE
            } else if (context?.platform === "Whimstay") {
              scope[f.getId()] = WHIMSTAY_PLATFORM_FEE_RATE
            } else {
              scope[f.getId()] = 0
            }
            return
          }
          if (f.getId() === PROCESSING_FEE_RATE_PAID) {
            if (context?.platform === "Marriott") {
              scope[f.getId()] = HVMI_PROCESSING_FEE_RATE
            } else {
              scope[f.getId()] = 0
            }
            return
          }
        }
        if (f.getId() === PROCESSING_FEE_RATE && context?.platform !== "airbnb") {
          if (
            this.netIncome.codeVersion > 8 &&
            (context?.platform === "Booking.com" ||
              context?.platform === "Marriott" ||
              context?.platform === "Whimstay" ||
              context?.platform === "Tripadviser")
          ) {
            scope[f.getId()] = 0 // no processing fee, they collect payment themselves
            return
          } else {
            scope[f.getId()] =
              this.netIncome.codeVersion > 7
                ? VRBO_AND_DIRECT_PROCESSING_FEE_RATE_GTE_8
                : VRBO_AND_DIRECT_PROCESSING_FEE_RATE_LTE_7
            return
          }
        }
        if (f.getId() === PLATFORM_FEE_RATE && context?.platform !== "airbnb") {
          if (this.netIncome.codeVersion < 6) {
            // up until v6, we wrongly treated ALL non-Airbnb bookings as having a platform fee
            return
          }
          if (this.netIncome.codeVersion > 8) {
            if (context?.platform === "Booking.com") {
              scope[f.getId()] = BOOKING_DOT_COM_PLATFORM_FEE_RATE
              return
            }
          }
          if (context?.platform === "vrbo") {
            if (this.netIncome.codeVersion <= 10) {
              scope[f.getId()] = VRBO_PLATFORM_FEE_RATE_LTE_10
            } else {
              scope[f.getId()] = VRBO_PLATFORM_FEE_RATE_GTE_11
            }
            return
          } else {
            scope[f.getId()] = DIRECT_PLATFORM_FEE_RATE
            return
          }
        }
        if (f.getId() === AIRBNB_TOGGLE && context?.platform !== "airbnb") {
          scope[f.getId()] = 0
          return
        }
        if (this.netIncome.codeVersion >= 11) {
          if (f.getId() === HVMI_TOGGLE) {
            scope[f.getId()] = context?.platform === "Marriott" ? 1 : 0
            return
          }
        }
        if (this.netIncome.codeVersion >= 12) {
          if (f.getId() === WHIMSTAY_TOGGLE) {
            scope[f.getId()] = context?.platform === "Whimstay" ? 1 : 0
            return
          }
        }
      }
      scope[f.getId()] = compute(f)
    })
    if (booking?.revision) {
      this.scopeCache.set(key, scope)
    }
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

  withFeeOverride(
    fee: BookingNamedFee,
    update: {
      value: number | undefined
    }
  ): BookingValuation {
    return bookingValuationCopy(this, {
      netIncome: { expression: this.netIncome.expression, codeVersion: this.netIncome.codeVersion },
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
    update: {
      amount: string
      displayName?: string
    }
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
      netIncome: {
        expression: this.netIncome.expression.replaceAll(fee.getId(), newFee.getId()),
        codeVersion: this.netIncome.codeVersion,
      },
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
        description: "Cleaning fee paid by guest.",
        indelible: true,
        valueFormat: "dollar",
        cannotRename: true,
        overridable: true,
        uneditable: true,
      }),
      {
        ...createBookingFee({
          kind: "fee-kooptian",
          displayName: "Cleaning Fee Taxes Toggle",
          id: CLEANING_TAXES_TOGGLE,
          expression: "1",
          description: "1 if cleaning fee taxes ought to be included, 0 if not.",
          indelible: true,
          cannotRename: true,
          uneditable: true,
          valueFormat: "percentage",
          overridable: false,
          omitFromIncomeExplanation: true,
          omitFromClientExplanation: true,
        }),
      },
      createBookingFee({
        kind: "fee-kooptian",
        displayName: "Taxes Owed",
        id: TAXES_OWED,
        expression: `${TAXES_SANS_CLEANING} + (${CLEANING_TAXES_TOGGLE} * ${CLEANING_FEE_TAX})`,
        description: "How much of the payout should be remitted to the government.",
        uneditable: true,
        mustShowDefinitionInBookingEditor: true,
        valueFormat: "dollar",
        omitFromClientExplanation: true,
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
        uneditable: true,
      }),
      createBookingFee({
        kind: "fee-kooptian",
        displayName: "Platform Rate",
        expression: "0",
        description: "the rate the platform charges per booking",
        indelible: true,
        omitFromIncomeExplanation: true,
        valueFormat: "percentage",
        uneditable: true,
      }),
      {
        ...createBookingFee({
          kind: "fee-vendor",
          displayName: "Insurance Fee",
          id: INSURANCE_FEE,
          vendorFeeName: "Insurance Fee",
          description: "Insurance fee paid by the guest, if any.",
          overridable: true,
          omitFromClientExplanation: true,
          indelible: true,
          valueFormat: "dollar",
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-vendor",
          displayName: "Miscellaneous Fees",
          id: MISC_FEES_UNADJUSTED,
          vendorFeeName: "regulatoryAndPlatformFees",
          description: "Extra taxes or fees paid by the guest, naively calculated.",
          overridable: true,
          omitFromClientExplanation: true,
          indelible: true,
          valueFormat: "dollar",
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-vendor",
          displayName: "New Vrbo Listing Discount",
          id: NEW_VRBO_LISTING_DISCOUNT,
          vendorFeeName: "New Vrbo Listing Discount",
          description:
            "Discount applied *before* everything else. (Must deduct from regulatory_and_platform_fees.)",
          overridable: true,
          omitFromClientExplanation: true,
          indelible: true,
          valueFormat: "dollar",
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-vendor",
          displayName: "The \"Taxes\" figure as reported for Marriott bookings",
          id: HVMI_TAXES,
          vendorFeeName: "Taxes",
          description: "The value of \"Taxes\" (\"Flat Per Day Fee\" Taxes is ignored)",
          overridable: true,
          omitFromClientExplanation: true,
          indelible: true,
          valueFormat: "dollar",
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-kooptian",
          displayName: "Marriott Toggle",
          id: HVMI_TOGGLE,
          expression: "1",
          description: "1 if this is Marriott, 0 if not.",
          indelible: true,
          cannotRename: true,
          uneditable: true,
          valueFormat: "percentage",
          overridable: true,
          omitFromIncomeExplanation: true,
          omitFromClientExplanation: true,
          advanced: true,
        }),
      },
      createBookingFee({
        kind: "fee-kooptian",
        displayName: "Redundant cleaning fee reported for Marriott",
        id: REDUNDANT_CLEANING_FEE,
        expression: `${HVMI_TOGGLE} * ${CLEANING_FEE}`,
        description:
          "Marriott's regulatoryAndPlatformFees includes Flat Per Stay Fee, which is cleaning + insurance.",
        overridable: true,
        omitFromClientExplanation: true,
        indelible: true,
        valueFormat: "dollar",
      }),
      createBookingFee({
        kind: "fee-kooptian",
        displayName: "Miscellaneous Fees (Adjusted)",
        id: MISC_FEES_ADJUSTED,
        expression: `${MISC_FEES_UNADJUSTED} - ${NEW_VRBO_LISTING_DISCOUNT} - ${REDUNDANT_CLEANING_FEE}`,
        description: "Extra taxes or fees paid by the guest, excluding redundant terms.",
        uneditable: true,
        mustShowDefinitionInBookingEditor: true,
        valueFormat: "dollar",
        omitFromClientExplanation: true,
      }),
      {
        ...createBookingFee({
          kind: "fee-kooptian",
          displayName: "Processing Fee Rate",
          id: PROCESSING_FEE_RATE,
          expression: "0",
          description: "Rate the payment processor claws back. (0 for Airbnb, Marriott, Whimstay.)",
          indelible: true,
          cannotRename: true,
          uneditable: true,
          valueFormat: "percentage",
          overridable: true,
          omitFromClientExplanation: true,
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-kooptian",
          displayName: "Processing Fee Owed",
          displayNameForPdf: "Payment Processor",
          id: PROCESSING_FEE_OWED,
          expression: `${PROCESSING_FEE_RATE} * ${GUEST_PAYMENT}`,
          description: "Fee owed, if any, to the payment processor.",
          indelible: true,
          cannotRename: true,
          uneditable: true,
          valueFormat: "dollar",
          overridable: true,
          omitFromClientExplanation: true,
          mustShowInPdfIfNonZero: true,
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-kooptian",
          displayName: "Platform Fee Rate Owed",
          id: PLATFORM_FEE_RATE,
          expression: "0",
          description: "Rate the platform claws back. (0 for Airbnb, Marriott, Whimstay.)",
          indelible: true,
          cannotRename: true,
          uneditable: true,
          valueFormat: "percentage",
          overridable: true,
          omitFromClientExplanation: true,
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-kooptian",
          displayName: "Platform Fee Rate Paid",
          id: PLATFORM_FEE_RATE_PAID,
          expression: "0",
          // This is for use with HVMI and Whimstay. Like HVMI, Airbnb withholds the cut they want to take from
          // the payout. We do track the amount Airbnb has withheld. We just don't track it as a rate.
          description: "Rate the platform already took for itself. (Unused for Airbnb.)",
          indelible: true,
          cannotRename: true,
          uneditable: true,
          valueFormat: "percentage",
          overridable: true,
          omitFromClientExplanation: true,
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-kooptian",
          displayName: "Processing Fee Rate Paid",
          id: PROCESSING_FEE_RATE_PAID,
          expression: "0",
          // Like HVMI, Airbnb might withhold some amount in order to cover payment processing, but we don't track that
          // sub-item, we just track the overall amount they withheld.
          description:
            "Rate the platform already withdrew to cover payment processing. (Unused for Airbnb.)",
          indelible: true,
          cannotRename: true,
          uneditable: true,
          valueFormat: "percentage",
          overridable: true,
          omitFromClientExplanation: true,
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-kooptian",
          displayName: "Platform Fee Owed",
          displayNameForPdf: "Platform Fee",
          id: PLATFORM_FEE_OWED,
          // let's try to remove the SUBTOTAL term from this, as it's a very confusing term.
          // need to figure out what we can use to replace it.
          expression: `${PLATFORM_FEE_RATE} * (${GUEST_PAYMENT} - ${MISC_FEES_ADJUSTED} + ${INSURANCE_FEE} - ${TAXES_OWED})`,
          description: "Fee owed, if any, to the platform.",
          indelible: true,
          cannotRename: true,
          uneditable: true,
          valueFormat: "dollar",
          overridable: true,
          omitFromClientExplanation: true,
          mustShowInPdfIfNonZero: true,
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-kooptian",
          displayName: "Airbnb Toggle",
          id: AIRBNB_TOGGLE,
          expression: "1",
          description: "1 if this is Airbnb, 0 if not.",
          indelible: true,
          cannotRename: true,
          uneditable: true,
          valueFormat: "percentage",
          overridable: false,
          omitFromIncomeExplanation: true,
          omitFromClientExplanation: true,
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-kooptian",
          displayName: "Whimstay Toggle",
          id: WHIMSTAY_TOGGLE,
          expression: "1",
          description: "1 if this is Whimstay, 0 if not.",
          indelible: true,
          cannotRename: true,
          uneditable: true,
          valueFormat: "percentage",
          overridable: false,
          omitFromIncomeExplanation: true,
          omitFromClientExplanation: true,
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-kooptian",
          displayName: "Marriott Payment Processor Fee",
          id: HVMI_PAYMENT_PROCESSOR_FEE,
          expression: `${GUEST_PAYMENT} * ${PROCESSING_FEE_RATE_PAID} * ${HVMI_TOGGLE}`,
          description:
            "What Marriott withheld from the payout to cover the payment processing fee.",
          overridable: true,
          advanced: false,
          valueFormat: "dollar",
          mustShowDefinitionInBookingEditor: true,
          cannotRename: true,
          omitFromClientExplanation: true,
          omitFromIncomeExplanation: true,
          uneditable: true,
          indelible: true,
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-kooptian",
          displayName: "Whimstay Platfrom Fee",
          id: WHIMSTAY_PLATFORM_FEE,
          expression: `(${GUEST_PAYMENT} - ${TAXES_OWED}) * ${PLATFORM_FEE_RATE_PAID} * ${WHIMSTAY_TOGGLE}`,
          description:
            "What Marriott withheld from the payout to cover the payment processing fee.",
          overridable: true,
          advanced: false,
          valueFormat: "dollar",
          mustShowDefinitionInBookingEditor: true,
          cannotRename: true,
          omitFromClientExplanation: true,
          omitFromIncomeExplanation: true,
          uneditable: true,
          indelible: true,
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-kooptian",
          displayName: "Marriott Platform Fee",
          id: HVMI_PLATFORM_FEE,
          expression: `(${GUEST_PAYMENT} - ${HVMI_TAXES}) * ${PLATFORM_FEE_RATE_PAID} * ${HVMI_TOGGLE}`,
          description: "Marriott's service fee, if any.",
          overridable: true,
          advanced: false,
          valueFormat: "dollar",
          omitFromClientExplanation: true,
          omitFromIncomeExplanation: true,
          mustShowDefinitionInBookingEditor: true,
          cannotRename: true,
          uneditable: true,
          indelible: true,
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-kooptian",
          displayName: "Taxes and Fees Withheld by Platform",
          id: WITHHELD_BY_PLATFORM,
          expression: `${AIRBNB_TOGGLE} * (${MISC_FEES_ADJUSTED} + abs(${AIRBNB_FEE})) + ${HVMI_PLATFORM_FEE} + ${HVMI_PAYMENT_PROCESSOR_FEE} + ${WHIMSTAY_PLATFORM_FEE}`,
          description: "Taxes and fees that were kept by the platform.",
          indelible: true,
          cannotRename: true,
          uneditable: true,
          valueFormat: "dollar",
          overridable: true,
          omitFromIncomeExplanation: false,
          omitFromClientExplanation: true,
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
      {
        ...createBookingFee({
          kind: "fee-vendor",
          displayName: "Airbnb Fee",
          id: AIRBNB_FEE,
          vendorFeeName: AIRBNB_HOST_SERVICE_FEE,
          description: "Airbnb's service fee, if any.",
          overridable: true,
          advanced: true,
          valueFormat: "dollar",
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-vendor",
          displayName: "Cleaning Fee Tax",
          id: CLEANING_FEE_TAX,
          vendorFeeName: "cleaningFeeTaxAmount",
          description: "Taxes paid by the guest, if any, for the cleaning.",
          advanced: false,
          overridable: true,
          valueFormat: "dollar",
          omitFromClientExplanation: true,
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-vendor",
          displayName: "Taxes (Non-Cleaning) to Repay",
          id: TAXES_SANS_CLEANING,
          vendorFeeName: "taxAmount",
          description:
            "Taxes included in payout, not withheld by platform. Excludes any cleaning tax.",
          advanced: false,
          valueFormat: "dollar",
          overridable: true,
          omitFromClientExplanation: true,
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-vendor",
          displayName: "Guest Payment",
          id: GUEST_PAYMENT,
          vendorFeeName: "total",
          description: "What the guest paid.",
          valueFormat: "dollar",
          overridable: true,
          omitFromClientExplanation: true,
        }),
      },
      {
        ...createBookingFee({
          kind: "fee-vendor",
          displayName: toSentenceCase(SUBTOTAL),
          vendorFeeName: "subTotal",
          description: `Subtotal, as reported. Appears to be: ${SUBTOTAL_FORMULA}`,
          advanced: true,
          valueFormat: "dollar",
          overridable: true,
          omitFromClientExplanation: true,
          omitFromIncomeExplanation: true,
        }),
      },
      createBookingFee({
        kind: "fee-kooptian",
        displayName: "Taxes and Platform Fees",
        displayNamePlural: "Taxes and Platform Fees",
        id: TAXES_AND_MIDDLEMAN_FEES,
        expression: `${TAXES_OWED} + ${PROCESSING_FEE_OWED} + ${PLATFORM_FEE_OWED} + 
                     ${MISC_FEES_ADJUSTED} - ${WITHHELD_BY_PLATFORM} + 
                     abs(${AIRBNB_FEE}) + ${HVMI_PAYMENT_PROCESSOR_FEE} + ${HVMI_PLATFORM_FEE} + ${WHIMSTAY_PLATFORM_FEE}`,
        description:
          "How much of the payout goes to taxes, platforms, and payment processors. " +
          "Displayed to the client as Taxes and Platform Fees.",
        uneditable: true,
        valueFormat: "dollar",
      }),
      {
        ...createBookingFee({
          kind: "fee-kooptian",
          displayName: "Expenses",
          id: EXPENSES,
          expression: EXPENSES_FORMULA,
          description:
            "How much gets taken out of the payout before it gets divvied up between you and the " +
            "client. Includes the cleaning fee, for example.",
          indelible: true,
          valueFormat: "dollar",
          cannotRename: true,
          overridable: true,
          uneditable: true,
          omitFromIncomeExplanation: false,
          omitFromClientExplanation: true,
        }),
      },
      createBookingFee({
        kind: "fee-kooptian",
        displayName: "Management Fee",
        id: MANAGEMENT_FEE,
        expression: MANAGEMENT_FEE_FORMULA,
        description:
          "What you charge. The \"management_rate\" term is defined on a per-client basis and gets " +
          "imported during Refresh.",
        uneditable: false,
        valueFormat: "dollar",
      }),
    ],
    true,
    "non-placeholder"
  )

export const getFeesForBookingEditor = (
  valuation: BookingValuation,
  advanced?: boolean
): readonly BookingNamedFee[] =>
  [...valuation.namedFees].filter(
    (f) => advanced || (!f.advanced && f.overridable) || f.mustShowDefinitionInBookingEditor
  )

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

if (typeof window !== "undefined" && AUTH0_BYPASS) {
  const global = window as { Maths?: unknown; createBookingValuationDefault?: unknown }
  global.Maths = Maths
  global.createBookingValuationDefault = createBookingValuationDefault
}

export function getFeeCentsByName(valuation: BookingValuation, booking: BookingComposite) {
  return getFeeCentsByNameImpl(valuation.netIncome.codeVersion || 0, booking)
}
