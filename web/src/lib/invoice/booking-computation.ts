import Booking, { AIRBNB_HOST_SERVICE_FEE } from "../../entity/booking"
import BookingValuation, {
  BookingFeeInit,
  BookingNamedFee,
  BookingValuationFormula,
  createBookingFee,
} from "../../entity/booking-valuation"
import { AlertError } from "../alerts/alerts"
import Maths from "../math/maths"
import JsonSafe from "../json-safe"
import { be, beOrElse } from "../nulls"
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

type BookingValuationParam = keyof Pick<
  BookingValuation,
  "id" | "isDefault" | "netIncome" | "namedFees"
>

type BookingValuationArgs = { [K in BookingValuationParam]?: BookingValuation[K] }

export const bookingValuationCopy = (
  valuation: BookingValuation,
  args: BookingValuationArgs,
  skipValidation?: boolean
): BookingValuation => {
  function getArg<K extends BookingValuationParam>(k: K): BookingValuation[K] {
    return beOrElse(args[k] as BookingValuation[K] | undefined, valuation[k])
  }
  return new BookingValuationImpl(
    getArg("isDefault"),
    getArg("id"),
    getArg("netIncome"),
    getArg("namedFees"),
    !!skipValidation
  )
}

class BookingValuationImpl implements BookingValuation {
  // TODO: we will run into bugs here if/when they ever change a fee field's var name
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
    skipValidation: boolean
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
    this.netIncome = { expression: netIncome.expression.trim().toLowerCase() }
    this.namedFees = namedFees.map((f) => ({ ...f, varName: f.getId().trim().toLowerCase() }))
    this.isDefault = isDefault
  }

  private static validateNamedFields(description: string, namedFees: BookingNamedFees) {
    if (new Set(namedFees.map((f) => f.getId())).size !== namedFees.length) {
      throw new AlertError(
        `invalid booking valuation: ${description}`,
        `one or more duplicate kooptian fee names: ${JsonSafe.stringify(namedFees)}`
      )
    }
    if (namedFees.find((f) => f.getId() === "revenue")) {
      throw new AlertError(
        `invalid booking valuation: ${description}`,
        `field name "revenue" is forbidden: ${JsonSafe.stringify(namedFees)}`
      )
    }
  }

  private static validateFormulas(
    description: string,
    netIncomeFormula: BookingValuationFormula,
    namedFees: BookingNamedFees
  ) {
    console.log(
      "validating formulas:",
      JsonSafe.stringify(netIncomeFormula),
      JsonSafe.stringify(namedFees)
    )
    const scope: { [k in string]: 0 } = {
      revenue: 0,
    }
    namedFees.filter((f) => f.kind === "fee-vendor").forEach((f) => (scope[be(f).getId()] = 0))
    namedFees.forEach((f) => {
      if (f.kind !== "fee-kooptian") {
        return
      }
      try {
        scope[f.getId()] = Maths.evaluate(f.expression, scope)
      } catch (error) {
        console.log(`mathjs error message for fee ${f.displayName} was:`, error.message)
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
    } catch (error) {
      console.log("mathjs error message for netIncomeFormula was:", error.message)
      throw new AlertError(
        `invalid booking valuation: ${description}`,
        `net income formula is invalid: ${netIncomeFormula.expression}; 
        scope: ${JsonSafe.stringify(scope)}; error: ${error.message}`,
        error
      )
    }
  }

  computeIncomeCents(booking: Booking): number {
    const scope = this.computeFieldScope(booking)
    const result = evaluateOrZero(this.netIncome.expression, scope)
    return result * 100
  }

  computeFieldScope(booking?: Booking): { [k in string]: number } {
    const resultByFeeId = new Map<string, number>()
    const scope: { [k in string]: number } = {
      revenue: booking ? computeRevenueCents(booking) / 100 : 0,
    }
    this.namedFees.forEach((f) => {
      if (f.kind === "fee-vendor") {
        resultByFeeId.set(f.getId(), (booking?.feeCentsByName.get(f.vendorFeeName) || 0) / 100.0)
      }
    })
    function compute(formula: BookingValuationFormula): number {
      return evaluateOrZero(formula.expression, scope)
    }
    this.namedFees.forEach((f) => {
      if (f.kind === "fee-kooptian") {
        resultByFeeId.set(f.getId(), compute(f))
      }
    })
    resultByFeeId.forEach((result, feeId) => {
      scope[feeId] = result
    })
    return scope
  }

  toString(): string {
    const scope = this.computeFieldScope()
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
    { expression: "revenue - cleaning_fee - airbnb_fee" },
    [
      createBookingFee({
        kind: "fee-kooptian",
        displayName: "Cleaning Fee",
        expression: "75",
        description: "a regular cleaning",
      }),
      {
        ...createBookingFee({
          kind: "fee-vendor",
          displayName: "Airbnb Fee",
          vendorFeeName: AIRBNB_HOST_SERVICE_FEE,
          description: "Airbnb's service fee, if any",
        }),
      },
    ],
    true
  )
