import Booking from "./booking"

export default interface BookingValuation {
  readonly id: string
  readonly isDefault?: undefined
}

export interface BookingValuationDefault {
  readonly isDefault: true
}

export type BookingValuationField =
  | {
      kind: "revenue"
    }
  | {
      kind: "fee"
      name: string
    }

export function parseBookingValuationField(kindDotName: string): BookingValuationField {
  const asTuple = kindDotName.split(".")
  const [kind] = asTuple
  if (kind !== "fee" && kind !== "revenue") {
    throw new Error(`not a valid booking valuation field representation: ${kindDotName}`)
  }
  if (kind === "fee" && asTuple.length === 1) {
    throw new Error(`not a valid booking valuation field representation: ${kindDotName}`)
  }
  if (kind === "revenue" && asTuple.length !== 1) {
    throw new Error(`not a valid booking valuation field representation: ${kindDotName}`)
  }
  if (kind === "revenue") {
    return { kind }
  } else {
    const name = kindDotName.substring(kindDotName.indexOf(".") + 1)
    return { kind, name }
  }
}

export function encodeBookingValuationField(field: BookingValuationField): string {
  if (field.kind === "revenue") {
    return "revenue"
  } else {
    return `${field.kind}.${field.name}`
  }
}

type BookingValuationFormula = { expression: string }
type BookingNamedFee = { name: string; expression: BookingValuationFormula }

class BookingValuationImpl {
  private readonly fields: readonly BookingValuationField[]
  private readonly netIncome: BookingValuationFormula
  private readonly namedFees: readonly BookingNamedFee[]

  constructor(
    fields: BookingValuationField[],
    netIncome: BookingValuationFormula,
    namedFees: readonly BookingNamedFee[]
  ) {
    this.fields = fields
    this.netIncome = netIncome
    this.namedFees = namedFees
  }

  computeIncomeCents(booking: Booking): number {
    throw new Error("not implemented")
  }

  computeNamedFees(booking: Booking): readonly { name: string; cents: number }[] {
    throw new Error("not implemented")
  }

  valueByField(booking: Booking): ReadonlyMap<BookingValuationField, number> {
    return new Map<BookingValuationField, number>(
      this.fields.map((field) => {
        if (field.kind === "revenue") {
          return [field, booking.revenueCents]
        }
        return [field, booking.feeCentsByName.get(field.name) || 0]
      })
    )
  }
}
