import Booking, { AIRBNB_HOST_SERVICE_FEE } from "../../entity/booking"
import BookingValuationCustom, {
  BookingNamedFee,
  BookingValuation,
  BookingValuationDefault,
  KooptianFee,
} from "../../entity/booking-valuation"
import { AlertError } from "../alerts/alerts"
import Maths from "../math/maths"
import JsonSafe from "../json-safe"

export type BookingValuationFormula = { expression: string }

export type BookingNamedFees = readonly BookingNamedFee[]

type IsDefault<T, A, B> = T extends "default" ? A : B

class BookingValuationImpl<T extends "default" | "custom"> implements BookingValuation {
  public readonly id: IsDefault<T, "NO_ID", string>
  private readonly netIncome: BookingValuationFormula
  private readonly namedFees: BookingNamedFees
  public readonly isDefault: IsDefault<T, true, undefined>

  constructor(
    isDefault: T,
    id: IsDefault<T, "NO_ID", string>,
    netIncome: BookingValuationFormula,
    namedFees: BookingNamedFees,
    skipValidation?: boolean
  ) {
    if (!skipValidation) {
      BookingValuationImpl.validateNamedFields(id, namedFees)
      BookingValuationImpl.validateFormulas(id, netIncome, namedFees)
    }
    this.id = id
    this.netIncome = netIncome
    this.namedFees = namedFees
    this.isDefault = (isDefault === "default" ? true : undefined) as IsDefault<T, true, undefined>
  }

  private static validateNamedFields(id: string, namedFees: BookingNamedFees) {
    if (new Set(namedFees.map((f) => f.varName)).size !== namedFees.length) {
      throw new AlertError(
        `invalid booking valuation: ${id === "NO_ID" ? "default-booking-valuation" : id}`,
        `one or more duplicate kooptian fee names: ${JsonSafe.stringify(namedFees)}`
      )
    }
    if (namedFees.find((f) => f.varName === "revenue")) {
      throw new AlertError(
        `invalid booking valuation: ${id === "NO_ID" ? "default-booking-valuation" : id}`,
        `field name "revenue" is forbidden: ${JsonSafe.stringify(namedFees)}`
      )
    }
  }

  private static validateFormulas(
    id: string,
    formula: BookingValuationFormula,
    namedFees: BookingNamedFees
  ) {
    function validateFormulaRestricted(
      subFormula: BookingValuationFormula,
      forbidden: readonly KooptianFee[]
    ): void {
      const scope: {
        [k in string]: 0
      } = {
        revenue: 0,
      }
      namedFees
        .filter((field) => field.kind !== "fee-kooptian" || forbidden.indexOf(field) < 0)
        .forEach((field): void => {
          if (field.kind === "fee-kooptian") {
            validateFormulaRestricted(field, forbidden.concat([field]))
          }
          scope[`${field.varName}`] = 0
        })
      try {
        Maths.evaluate(subFormula.expression, scope)
      } catch (error) {
        console.log("mathjs error was:", error)
        const badFee = forbidden.length && forbidden[forbidden.length - 1]
        let message: string
        if (badFee) {
          message =
            `kooptian-defined fee "${badFee.varName}") is invalid or references itself: ` +
            `${badFee.expression}: ${error.message}`
        } else {
          message = `formula is invalid: ${subFormula.expression}: ${error.message}`
        }
        throw new AlertError(
          `invalid booking valuation: ${id === "NO_ID" ? "default-booking-valuation" : id}`,
          message
        )
      }
    }
    validateFormulaRestricted(formula, [])
  }

  computeIncomeCents(booking: Booking): number {
    throw new Error("not implemented")
  }

  computeNamedFees(booking: Booking): ReadonlyMap<string, number> {
    throw new Error("not implemented")
  }
}

export const createBookingValuation = (
  id: string,
  netIncomeFormula: BookingValuationFormula,
  namedFeeFormulas: BookingNamedFees,
  validation: "validate" | "skipValidation"
): BookingValuationCustom => {
  return new BookingValuationImpl(
    "custom",
    id,
    netIncomeFormula,
    namedFeeFormulas,
    validation === "skipValidation"
  )
}

export const DEFAULT_BOOKING_VALUATION: BookingValuationDefault = new BookingValuationImpl(
  "default",
  "NO_ID",
  { expression: "revenue - cleaning_fee - airbnb_service_fee" },
  [
    {
      kind: "fee-kooptian",
      varName: "cleaning_fee",
      displayName: "Cleaning Fee",
      expression: "125",
    },
    {
      kind: "fee-vendor",
      varName: "airbnb_service_fee",
      vendorFeeName: AIRBNB_HOST_SERVICE_FEE,
    },
  ]
)
