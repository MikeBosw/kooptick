import Booking, { AIRBNB_HOST_SERVICE_FEE } from "../../entity/booking"
import BookingValuationCustom, {
  BookingValuation,
  BookingValuationDefault,
} from "../../entity/booking-valuation"
import { computeRevenue } from "./invoice-computation"
import { AlertError } from "../alerts/alerts"
import Maths from "../math/maths"
import JsonSafe from "../json-safe"

export type BookingValuationFormula = { expression: string }

export type BookingKooptianFees = readonly (BookingValuationFormula & { name: string })[]

export type BookingValuationField =
  | {
      kind: "revenue"
    }
  | {
      kind: "fee-vendor"
      vendorFeeName: string
    }
  | {
      kind: "fee-kooptian"
      kooptianFeeIndex: number
    }

export function parseBookingValuationField(kindDotName: string): BookingValuationField {
  const asTuple = kindDotName.split(".")
  const [kind] = asTuple
  if (kind !== "revenue" && kind !== "fee-vendor" && kind !== "fee-kooptian") {
    throw new Error(`not a valid booking valuation field representation: ${kindDotName}`)
  }
  if (kind !== "revenue" && asTuple.length === 1) {
    throw new Error(`not a valid booking valuation field representation: ${kindDotName}`)
  }
  if (kind === "revenue" && asTuple.length !== 1) {
    throw new Error(`not a valid booking valuation field representation: ${kindDotName}`)
  }
  const name = kindDotName.substring(kindDotName.indexOf(".") + 1)
  const index = Number.parseInt(name)
  switch (kind) {
  case "revenue":
    return { kind }
  case "fee-vendor":
    return { kind, vendorFeeName: name }
  case "fee-kooptian":
    if (isNaN(index)) {
      throw new Error(`not a valid booking valuation field representation: ${kindDotName}`)
    }
    return { kind, kooptianFeeIndex: index }
  }
}

export function encodeBookingValuationField(field: BookingValuationField): string {
  if (field.kind === "revenue") {
    return "revenue"
  } else {
    return `${field.kind}.${
      field.kind === "fee-kooptian" ? field.kooptianFeeIndex : field.vendorFeeName
    }`
  }
}

type IsDefault<T, A, B> = T extends "default" ? A : B

class BookingValuationImpl<T extends "default" | "custom"> implements BookingValuation {
  public readonly id: IsDefault<T, "NO_ID", string>
  private readonly fields: readonly BookingValuationField[]
  private readonly netIncome: BookingValuationFormula
  private readonly namedFees: BookingKooptianFees
  public readonly isDefault: IsDefault<T, true, undefined>

  constructor(
    isDefault: T,
    id: IsDefault<T, "NO_ID", string>,
    fields: readonly BookingValuationField[],
    netIncome: BookingValuationFormula,
    namedFees: BookingKooptianFees,
    skipValidation?: boolean
  ) {
    if (!skipValidation) {
      BookingValuationImpl.validateKooptianFields(id, fields, namedFees)
      BookingValuationImpl.validateFormulas(id, netIncome, fields, namedFees)
    }
    this.id = id
    this.fields = fields
    this.netIncome = netIncome
    this.namedFees = namedFees
    this.isDefault = (isDefault === "default" ? true : undefined) as IsDefault<T, true, undefined>
  }

  private static validateKooptianFields(
    id: string,
    fields: readonly BookingValuationField[],
    namedFees: BookingKooptianFees
  ) {
    fields
      .map((f) => (f.kind === "fee-kooptian" ? f.kooptianFeeIndex : undefined))
      .forEach((i) => {
        if (i !== undefined && i >= namedFees.length) {
          throw new AlertError(
            `invalid booking valuation: ${id === "NO_ID" ? "default-booking-valuation" : id}`,
            `kooptian fee #${i + 1} is referenced but there are only ${
              namedFees.length
            } kooptian-defined fees`
          )
        }
      })
    if (new Set(namedFees.map((f) => f.name)).size !== namedFees.length) {
      throw new AlertError(
        `invalid booking valuation: ${id === "NO_ID" ? "default-booking-valuation" : id}`,
        `one or more duplicate kooptian fee names: ${JsonSafe.stringify(namedFees)}`
      )
    }
  }

  private static validateFormulas(
    id: string,
    formula: BookingValuationFormula,
    fields: readonly BookingValuationField[],
    namedFees: BookingKooptianFees
  ) {
    function validateFormulaRestricted(
      subFormula: BookingValuationFormula,
      forbidden: readonly { kind: "fee-kooptian"; kooptianFeeIndex: number }[]
    ): void {
      const scope: {
        [k in string]: 0
      } = {}
      fields
        .filter((field) => field.kind !== "fee-kooptian" || forbidden.indexOf(field) < 0)
        .forEach((field, index): void => {
          switch (field.kind) {
          case "revenue":
            scope["revenue"] = 0
            return
          case "fee-vendor":
            scope[`F${index}`] = 0
            return
          case "fee-kooptian":
            validateFormulaRestricted(
              namedFees[field.kooptianFeeIndex],
              forbidden.concat([field])
            )
            scope[`F${index}`] = 0
            return
          }
        })
      try {
        Maths.evaluate(subFormula.expression, scope)
      } catch (error) {
        const badFeeIndex = forbidden.length && forbidden[forbidden.length - 1].kooptianFeeIndex
        throw new AlertError(
          `invalid booking valuation: ${id === "NO_ID" ? "default-booking-valuation" : id}`,
          badFeeIndex
            ? `formula of kooptian-fee field #${badFeeIndex + 1} ("${
              namedFees[badFeeIndex].name
            }") is invalid or references itself: ${namedFees[badFeeIndex].expression}`
            : `formula is invalid: ${subFormula.expression}`
        )
      }
    }
    validateFormulaRestricted(formula, [])
  }

  computeIncomeCents(booking: Booking): number {
    throw new Error("not implemented")
  }

  computeNamedFees(booking: Booking): readonly { name: string; cents: number }[] {
    throw new Error("not implemented")
  }

  valueByField(booking: Booking): ReadonlyMap<BookingValuationField, number> {
    const addOnFees = this.computeNamedFees(booking)
    return new Map<BookingValuationField, number>(
      this.fields.map((field) => {
        switch (field.kind) {
        case "revenue":
          return [field, computeRevenue(booking.revenueCents, booking)]
        case "fee-vendor":
          return [field, booking.feeCentsByName.get(field.vendorFeeName) || 0]
        case "fee-kooptian":
          return [field, addOnFees[field.kooptianFeeIndex].cents]
        }
      })
    )
  }
}

export const createBookingValuation = (
  id: string,
  fields: string[],
  netIncomeFormula: BookingValuationFormula,
  namedFeeFormulas: BookingKooptianFees,
  validation: "validate" | "skipValidation"
): BookingValuationCustom => {
  return new BookingValuationImpl(
    "custom",
    id,
    fields.map(parseBookingValuationField),
    netIncomeFormula,
    namedFeeFormulas,
    validation === "skipValidation"
  )
}

export const DEFAULT_BOOKING_VALUATION: BookingValuationDefault = new BookingValuationImpl(
  "default",
  "NO_ID",
  [
    {
      kind: "fee-vendor",
      vendorFeeName: AIRBNB_HOST_SERVICE_FEE,
    },
    {
      kind: "fee-kooptian",
      kooptianFeeIndex: 0,
    },
  ],
  { expression: "revenue - cleaning_fee - fee_2" },
  [{ name: "Cleaning Fee", expression: "12500" }]
)
