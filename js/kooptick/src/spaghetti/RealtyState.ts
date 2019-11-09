import { Realty } from '../services/realtor'

export class RealtyState {
  realties: Realty[]
  private readonly onChange: () => void

  constructor(onChange: () => void) {
    this.setRealties = this.setRealties.bind(this)
    this.clear = this.clear.bind(this)
    this.onChange = onChange
  }

  setRealties(realties: Realty[]) {
    if (JSON.stringify(realties) === JSON.stringify(this.realties)) {
      return
    }
    console.log('realties updated:', realties)
    this.realties = [...realties]
    this.onChange()
  }

  clear() {
    this.realties = []
    this.onChange()
  }
}
