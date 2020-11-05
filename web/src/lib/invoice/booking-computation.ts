import Booking, { AIRBNB_HOST_SERVICE_FEE } from "../../entity/booking"
import BookingValuation, {
  BookingNamedFee,
  BookingValuationFormula,
} from "../../entity/booking-valuation"
import { AlertError } from "../alerts/alerts"
import Maths from "../math/maths"
import JsonSafe from "../json-safe"
import { be } from "../nulls"
import { computeRevenueCents } from "./invoice-computation"
import { toSentenceCase } from "../text/text"

type BookingNamedFees = readonly BookingNamedFee[]

const evaluateOrZero = (expression: string, scope: { [p: string]: number }) => {
  try {
    return Maths.evaluate(expression, scope)
  } catch (e) {
    console.log(`error evaluating ${expression}`, e)
    return 0
  }
}

class BookingValuationImpl implements BookingValuation {
  // TODO: we will run into bugs here if/when they ever change a fee field's name
  private static readonly validated = new Set<string>()

  public readonly id: string
  public readonly netIncome: BookingValuationFormula
  public readonly namedFees: BookingNamedFees
  public readonly isDefault: boolean

  constructor(
    isDefault: boolean,
    id: string,
    netIncome: BookingValuationFormula,
    namedFees: BookingNamedFees,
    skipValidation?: boolean
  ) {
    if (!skipValidation) {
      const validationKey = JSON.stringify([netIncome, namedFees])
      if (!BookingValuationImpl.validated.has(validationKey)) {
        BookingValuationImpl.validateNamedFields(id, namedFees)
        BookingValuationImpl.validateFormulas(id, netIncome, namedFees)
        BookingValuationImpl.validated.add(validationKey)
      }
    }
    this.id = id
    this.netIncome = netIncome
    this.namedFees = namedFees
    this.isDefault = isDefault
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
    netIncomeFormula: BookingValuationFormula,
    namedFees: BookingNamedFees
  ) {
    const scope: { [k in string]: 0 } = {
      revenue: 0,
    }
    namedFees.filter((f) => f.kind === "fee-vendor").forEach((f) => (scope[be(f).varName] = 0))
    namedFees.forEach((f) => {
      if (f.kind !== "fee-kooptian") {
        return
      }
      try {
        scope[f.varName] = Maths.evaluate(f.expression, scope)
      } catch (error) {
        console.log("mathjs error was:", error)
        throw new AlertError(
          `invalid booking valuation: ${id === "NO_ID" ? "default-booking-valuation" : id}`,
          `formula for fee "${f.varName}" is invalid: ${f.expression}: ${error.message}`
        )
      }
    })
    try {
      Maths.evaluate(netIncomeFormula.expression, scope)
    } catch (error) {
      throw new AlertError(
        `invalid booking valuation: ${id === "NO_ID" ? "default-booking-valuation" : id}`,
        `net income formula is invalid: ${netIncomeFormula}: ${error.message}`
      )
    }
  }

  computeIncomeCents(booking: Booking): number {
    const scope = this.computeFieldScope(booking)
    const result = evaluateOrZero(this.netIncome.expression, scope)
    return result * 100
  }

  computeFieldScope(booking?: Booking): { [k in string]: number } {
    const resultByVarName = new Map<string, number>()
    const scope: { [k in string]: number } = {
      revenue: booking ? computeRevenueCents(booking) / 100 : 0,
    }
    this.namedFees.forEach((f) => {
      if (f.kind === "fee-vendor") {
        resultByVarName.set(f.varName, (booking?.feeCentsByName.get(f.vendorFeeName) || 0) / 100.0)
      }
    })
    function compute(formula: BookingValuationFormula): number {
      return evaluateOrZero(formula.expression, scope)
    }
    this.namedFees.forEach((f) => {
      if (f.kind === "fee-kooptian") {
        resultByVarName.set(f.varName, compute(f))
      }
    })
    resultByVarName.forEach((result, varName) => {
      scope[varName] = result
    })
    return scope
  }

  toString(): string {
    const scope = this.computeFieldScope()
    const expression = Maths.parse(this.netIncome.expression, scope)
    const symbols = expression.filter((node) => node.isSymbolNode)
    let rawString = expression.toString()
    symbols.forEach((s) => {
      const fee = this.namedFees.find((f) => f.varName === s.name)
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
}

export const createBookingValuation = (
  isDefault: boolean,
  id: string,
  netIncomeFormula: BookingValuationFormula,
  namedFeeFormulas: BookingNamedFees,
  validation: "validate" | "skipValidation"
): BookingValuation => {
  return new BookingValuationImpl(
    isDefault,
    id,
    netIncomeFormula,
    namedFeeFormulas,
    validation === "skipValidation"
  )
}

export const createBookingValuationDefault: () => BookingValuation = () =>
  new BookingValuationImpl(
    true,
    "",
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
