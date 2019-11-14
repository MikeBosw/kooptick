import { Realty } from '../services/realtor'

export class RealtySpaghetti {
  realties: Realty[]
  loaded: boolean
  private readonly onChange: () => void

  constructor(onChange: () => void) {
    this.setRealties = this.setRealties.bind(this)
    this.clear = this.clear.bind(this)
    this.onChange = onChange
    this.loaded = false
  }

  setRealties(realties: Realty[]) {
    if (JSON.stringify(realties) === JSON.stringify(this.realties)) {
      return
    }
    this.loaded = true
    console.log('realties updated:', realties)
    this.realties = [...realties]
    this.onChange()
  }

  clear() {
    this.loaded = false
    this.realties = []
    this.onChange()
  }
}
