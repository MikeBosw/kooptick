import { LoadingState } from "./loading-context"

export class LoadingGate {
  private readonly awaiting: Set<string>
  private readonly onChange: (state: LoadingState) => void

  constructor(onChange: (state: LoadingState) => void) {
    this.awaiting = new Set()
    this.onChange = onChange
    this.setLoading = this.setLoading.bind(this)
    this.loading = this.loading.bind(this)
    let lastLoading = 0
    setInterval(() => {
      if (!this.loading()) {
        lastLoading = 0
      } else {
        if (!lastLoading) {
          lastLoading = new Date().getTime()
        } else {
          if (new Date().getTime() - lastLoading > 2000) {
            console.log("still loading:", this.awaiting)
          }
          if (new Date().getTime() - lastLoading > 30000) {
            if (window) {
              window.location.reload()
            }
          }
        }
      }
    }, 1000)
  }

  loading(): boolean {
    return this.awaiting.size > 0
  }

  setLoading(key: string, loading: boolean, details?: unknown): void {
    if (loading !== this.awaiting.has(key)) {
      console.log(`isLoading(${key}): ${this.awaiting.has(key)} -> ${loading}`, { details })
    }
    if (loading) {
      this.awaiting.add(key)
    } else {
      this.awaiting.delete(key)
    }
    this.onChange({ setLoading: this.setLoading, loading: this.loading() })
  }
}
