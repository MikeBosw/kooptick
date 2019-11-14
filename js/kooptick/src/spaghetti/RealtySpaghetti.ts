import { Realty } from '../services/realtor'
import { defaultRealtyState, RealtyState } from '../state/RealtyState'

export class RealtySpaghetti {
  private state: RealtyState = defaultRealtyState()
  private readonly onChange: () => void

  constructor(onChange: () => void) {
    this.setRealties = this.setRealties.bind(this)
    this.clear = this.clear.bind(this)
    this.onChange = onChange
  }

  setRealties(realties: Realty[]) {
    if (JSON.stringify(realties) === JSON.stringify(this.state.realties)) {
      return
    }
    console.log('realties updated:', realties)
    this.state = { loaded: true, realties: [...realties] }
    this.onChange()
  }

  getState() {
    return this.state
  }

  clear() {
    this.state = defaultRealtyState()
    this.onChange()
  }
}
