import gql from 'graphql-tag'
import { ModifiableStreemSubscriber, StreemResult, StreemSubscriber } from './streem'
import { Hoom, HoomError } from './hoom'
import { AsyncResult, Result } from '../lib/result'

const GET_BOOKINGS = gql`
  subscription Bookings($realtyId: uuid!) {
    bookings_booking(where: { realty_id: { _eq: $realtyId } }) {
      revenue
      realty_id
      id
      start_at
      end_at
      cleaning_fee
      import_blob_hostfully
    }
  }
`

const GET_REALTIES = gql`
  subscription($userId: uuid!) {
    realties_realty(where: { user_id: { _eq: $userId } }) {
      address
      id
      name
      last_booking_import
    }
  }
`

export interface RealtyStub {
  readonly address: string
  readonly name: string
  readonly last_booking_import?: string
}

export interface Realty extends RealtyStub {
  readonly id: string
}

export interface Booking {
  readonly id: string
  readonly start_at: string
  readonly end_at: string
  readonly revenue: number
  readonly cleaning_fee: number
  readonly status: string
  readonly import_blob_hostfully?: {
    readonly lead: {
      readonly status: string
    }
  }
}

type RealtiesData = { realties_realty: Realty[] }

class RealtiesSubscriber implements StreemSubscriber<RealtiesData> {
  private readonly onRealties: (realties: Realty[]) => {}

  constructor(onRealties: (realties: Realty[]) => {}) {
    this.onRealties = onRealties
  }

  getQuery(userId: string) {
    return { query: GET_REALTIES, variables: { userId } }
  }

  onDisconnect() {
    this.onRealties([])
  }

  onUpdate(result: StreemResult<RealtiesData>) {
    if (!result.data) {
      return
    }
    this.onRealties(result.data.realties_realty)
  }

  getUniqueName(): string {
    return 'realties'
  }
}

type BookingsData = { bookings_booking: ReadonlyArray<Booking> }

class BookingsSubscriber extends ModifiableStreemSubscriber<BookingsData> {
  private realtyId: string | undefined
  private readonly onBookings: (bookings: ReadonlyArray<Booking>) => void

  constructor(onBookings: (bookings: ReadonlyArray<Booking>) => void) {
    super()
    this.onBookings = onBookings
  }

  clearRealtyId() {
    this.realtyId = undefined
    this.triggerChange()
  }

  setRealtyId(realtyId: string) {
    this.realtyId = realtyId
    this.triggerChange()
  }

  getQuery(userId: string): { query: any; variables: any } | undefined {
    if (!this.realtyId) {
      return undefined
    }
    return { query: GET_BOOKINGS, variables: { realtyId: this.realtyId } }
  }

  onDisconnect() {
    this.onBookings([])
  }

  onUpdate(result: StreemResult<BookingsData>) {
    if (!result.data) {
      return
    }
    this.onBookings(result.data.bookings_booking)
  }

  getUniqueName(): string {
    return 'bookings'
  }
}

export class Realtor {
  private readonly hoom: Hoom
  private readonly subscribers: [StreemSubscriber<RealtiesData>, BookingsSubscriber]

  constructor(
    hoom: Hoom,
    onRealties: (realties: Realty[]) => {},
    onBookings: (bookings: ReadonlyArray<Booking>) => void
  ) {
    this.hoom = hoom
    this.subscribers = [new RealtiesSubscriber(onRealties), new BookingsSubscriber(onBookings)]
  }

  getSubscribers(): ReadonlyArray<StreemSubscriber<any>> {
    return this.subscribers
  }

  async create(realties: RealtyStub[], userId: string): AsyncResult<Array<Realty>, HoomError> {
    const realtiesWithUser = realties.map((stub: RealtyStub) => ({
      name: stub.name,
      address: stub.address,
      user: userId
    }))
    const result: Result<Array<RealtyStub & { url: string }>, HoomError> = await this.hoom.httpPost(
      'realties',
      realtiesWithUser
    )
    const idFromUrl = (url: string) =>
      url.substring(url.substring(0, url.length - 1).lastIndexOf('/'), url.length - 1)
    return result.map(realtiesWithoutUser =>
      realtiesWithoutUser.map(stub => ({
        name: stub.name,
        address: stub.address,
        id: idFromUrl(stub.url)
      }))
    )
  }

  /** Use this with React.useEffect() and clearBookingsSubscription. */
  setBookingsSubscription(realtyId: string) {
    this.subscribers[1].setRealtyId(realtyId)
  }

  /** Use this with React.useEffect() and setBookingsSubscription. */
  clearBookingsSubscription() {
    this.subscribers[1].clearRealtyId()
  }
}
