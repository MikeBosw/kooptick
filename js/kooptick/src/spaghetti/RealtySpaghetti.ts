import { Realty } from '../services/realtor'
import { defaultRealtyState, RealtyState } from '../context/RealtyContext'

export class RealtySpaghetti {
  private state: RealtyState = defaultRealtyState()
  private readonly onChange: () => void

  constructor(onChange: () => void) {
    this.setRealties = this.setRealties.bind(this)
    this.clear = this.clear.bind(this)
    this.onChange = onChange
  }

  setRealties(realties: Realty[]) {
    const newState = { loaded: true, realties: [...realties] }
    if (JSON.stringify(newState) === JSON.stringify(this.state)) {
      return
    }
    console.log('realties updated:', realties)
    this.state = newState
    this.onChange()
  }

  getState() {
    return this.state
  }

  clear() {
    this.state = defaultRealtyState()
    console.log('realties updated:', [])
    this.onChange()
  }
}
