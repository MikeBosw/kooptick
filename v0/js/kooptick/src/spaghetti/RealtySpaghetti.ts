import { Realty } from '../services/realtor'
import { defaultRealtyState, RealtyState } from '../context/RealtyContext'
import { Booking } from '../entity/realty/Booking'

export class RealtySpaghetti {
  private state: RealtyState = defaultRealtyState()
  private readonly onChange: () => void

  constructor(onChange: () => void) {
    this.setRealties = this.setRealties.bind(this)
    this.setBookings = this.setBookings.bind(this)
    this.clear = this.clear.bind(this)
    this.onChange = onChange
  }

  setRealties(realties: Realty[]) {
    const newState = {
      realtiesLoaded: true,
      realties: [...realties],
      bookingsForOneQueryLoaded: this.state.bookingsForOneQueryLoaded,
      bookingsForOneQuery: this.state.bookingsForOneQuery
    }
    if (JSON.stringify(newState) === JSON.stringify(this.state)) {
      return
    }
    console.log('realties updated:', realties)
    this.state = newState
    this.onChange()
  }

  setBookings(bookings: ReadonlyArray<Booking>) {
    const newState = {
      realtiesLoaded: this.state.realtiesLoaded,
      realties: this.state.realties,
      bookingsForOneQuery: [...bookings],
      bookingsForOneQueryLoaded: true
    }
    if (JSON.stringify(newState) === JSON.stringify(this.state)) {
      return
    }
    console.log('bookings updated:', bookings)
    this.state = newState
    this.onChange()
  }

  getState() {
    return this.state
  }

  clear() {
    this.state = defaultRealtyState()
    console.log('realties updated:', [])
    console.log('bookings updated:', [])
    this.onChange()
  }
}
