import { LoadingState } from "./loading-context"

export class LoadingGate {
  private readonly awaiting: Set<string>
  private readonly onChange: (state: LoadingState) => void

  constructor(onChange: (state: LoadingState) => void) {
    this.awaiting = new Set()
    this.onChange = onChange
    this.setLoading = this.setLoading.bind(this)
    this.loading = this.loading.bind(this)
  }

  loading(): boolean {
    return this.awaiting.size > 0
  }

  setLoading(key: string, loading: boolean): void {
    if (loading !== this.awaiting.has(key)) {
      console.log(`isLoading(${key}): ${this.awaiting.has(key)} -> ${loading}`)
    }
    if (loading) {
      this.awaiting.add(key)
    } else {
      this.awaiting.delete(key)
    }
    this.onChange({ setLoading: this.setLoading, loading: this.loading() })
  }
}
