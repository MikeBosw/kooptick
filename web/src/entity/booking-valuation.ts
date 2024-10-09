import { HasBookingFields } from "./booking"
import JsonSafe from "../lib/json-safe"

type BookingFieldCommon = {
  getId: () => string
  /** The way this fee is displayed outside of formulas */
  displayName: string
  displayNamePlural?: string
  displayNameForPdf?: string
  description: string
  indelible?: boolean
  advanced?: boolean
  /** Whether this field should be visible when editing a single booking within an invoice. */
  omitFromIncomeExplanation?: boolean
  /** Whether this field should be visible when producing a PDF or showing income at the invoice level. */
  omitFromClientExplanation?: boolean
  mustShowDefinitionInBookingEditor?: boolean
  mustShowInPdfIfNonZero?: boolean
  overridable?: boolean
  overrideValue?: number
  valueFormat: "percentage" | "dollar"
}

export type KooptianFee = BookingFieldCommon & {
  kind: "fee-kooptian"
  expression: string
  uneditable?: boolean
  cannotRename?: boolean
}

export type VendorFee = BookingFieldCommon & {
  kind: "fee-vendor"
  /** The name of this fee as chosen by Hostfully; cannot be user-defined */
  vendorFeeName: string
}

export type RentalPlatform =
  | "airbnb"
  | "vrbo"
  | "Booking.com"
  | "Google"
  | "Marriott"
  | "Home To Go"
  | "Other / Non-Airbnb"
  | "Tripadviser"
  | "Hostfully"
  | "Whimstay"

export const prettyPlatformName = (platform: RentalPlatform, codeVersion: number) => {
  if (platform === "airbnb") {
    return "Airbnb"
  } else if (platform === "vrbo") {
    if (codeVersion < 5) {
      return "Other / Non-Airbnb"
    }
    return "VRBO"
  } else {
    return platform
  }
}

export type BookingValuationContext = {
  cleaningFeeCents: number
  managementRate: number
  platform: RentalPlatform
}

export type BookingValuationFormula = {
  expression: string
  codeVersion?: number
}

export type BookingValuationFormulaHydrated = {
  expression: string
  codeVersion: number
}

// this now should really be BookingNamedField
export type BookingNamedFee = VendorFee | KooptianFee

export default interface BookingValuation {
  readonly id: string
  readonly isDefault: boolean
  readonly isPlaceholder: boolean
  readonly computeIncomeCents: (booking: HasBookingFields, ctx: BookingValuationContext) => number
  readonly computeFeeCents: (
    feeId: string,
    booking: HasBookingFields,
    ctx: BookingValuationContext
  ) => number | undefined
  readonly computeFeeCentsNoOverride: (
    feeId: string,
    booking: HasBookingFields,
    ctx: BookingValuationContext
  ) => number | undefined
  readonly namedFees: readonly BookingNamedFee[]
  readonly netIncome: BookingValuationFormula

  withNewFee(details: BookingFeeInit): BookingValuation

  withoutFee(f: BookingNamedFee): BookingValuation

  withRevisedFee(
    feeToEdit: KooptianFee,
    update: { amount: string; displayName?: string }
  ): BookingValuation

  withFeeOverride(
    feeToEdit: BookingNamedFee,
    update: { value: number | undefined }
  ): BookingValuation
}

export type BookingFeeInit =
  | ({ [k in keyof Omit<KooptianFee, "getId">]: KooptianFee[k] } & { id?: string })
  | ({ [k in keyof Omit<VendorFee, "getId">]: VendorFee[k] } & { id?: string })

export const createBookingFee = (fields: BookingFeeInit): KooptianFee | VendorFee => {
  const displayNameRaw =
    fields.kind === "fee-kooptian" ? fields.displayName : fields.displayName || fields.vendorFeeName
  if (`${typeof displayNameRaw}` !== "string" || !displayNameRaw) {
    console.error(
      "createBookingFee: displayName must be a string; got:",
      JsonSafe.stringifyIfPossible({ fields }) || { fields }
    )
  }
  const displayName = displayNameRaw.replaceAll(/[\s]+/g, " ").trim()
  const id = fields.id || displayName.replaceAll(" ", "_").toLowerCase()
  return {
    ...fields,
    displayName,
    getId: () => id,
  }
}

export const pluralizeFee = (fee: BookingNamedFee): string => {
  return fee.displayNamePlural
    ? fee.displayNamePlural
    : `${fee.displayName}${fee.displayName.endsWith("s") ? "" : "s"}`
}
