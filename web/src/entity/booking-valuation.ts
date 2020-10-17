export default interface BookingValuation {
  readonly id: string
  readonly isDefault?: undefined
}

export interface BookingValuationDefault {
  readonly isDefault: true
}
