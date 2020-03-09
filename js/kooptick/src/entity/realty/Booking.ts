export interface Booking {
  readonly id: string
  readonly realtyId: string
  readonly startAt: string
  readonly endAt: string
  readonly revenue: number
  readonly cleaningFee: number
  readonly status: string
}
