import { LoadingState } from "./loading-context"

export class LoadingGate {
  private readonly awaiting: { readonly fullScreen: Set<string>; readonly overlay: Set<string> }
  private readonly onChange: (state: LoadingState) => void

  constructor(onChange: (state: LoadingState) => void) {
    this.awaiting = { fullScreen: new Set(), overlay: new Set() }
    this.onChange = onChange
    this.setLoading = this.setLoading.bind(this)
    this.setLoadingOverlay = this.setLoadingOverlay.bind(this)
    this.loadingFullScreen = this.loadingFullScreen.bind(this)
    this.loadingOverlay = this.loadingOverlay.bind(this)
    let lastLoading = 0
    setInterval(() => {
      if (!this.loadingFullScreen()) {
        lastLoading = 0
      } else {
        if (!lastLoading) {
          lastLoading = new Date().getTime()
        } else {
          if (new Date().getTime() - lastLoading > 2000) {
            console.log("still loading:", {
              fullScreen: JSON.stringify(Array.from(this.awaiting.fullScreen)),
              overlay: JSON.stringify(Array.from(this.awaiting.overlay)),
            })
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

  loadingFullScreen(): boolean {
    return this.awaiting.fullScreen.size > 0
  }

  loadingOverlay(): boolean {
    return this.awaiting.overlay.size > 0
  }

  setLoading(key: string, loading: boolean, details?: unknown): void {
    const awaiting = this.awaiting.fullScreen
    if (loading !== awaiting.has(key)) {
      console.log(`isLoadingFullScreen(${key}): ${awaiting.has(key)} -> ${loading}`, { details })
    }
    if (loading) {
      awaiting.add(key)
    } else {
      awaiting.delete(key)
    }
    this.onChange({
      setLoading: this.setLoading,
      loading: { fullScreen: this.loadingFullScreen(), overlay: this.loadingOverlay() },
      setLoadingOverlay: this.setLoadingOverlay,
    })
  }

  setLoadingOverlay(key: string, loading: boolean, details?: unknown): void {
    const awaiting = this.awaiting.overlay
    if (loading !== awaiting.has(key)) {
      console.log(`isLoadingOverlay(${key}): ${awaiting.has(key)} -> ${loading}`, { details })
    }
    if (loading) {
      awaiting.add(key)
    } else {
      awaiting.delete(key)
    }
    this.onChange({
      setLoading: this.setLoading,
      loading: { fullScreen: this.loadingFullScreen(), overlay: this.loadingOverlay() },
      setLoadingOverlay: this.setLoadingOverlay,
    })
  }
}
