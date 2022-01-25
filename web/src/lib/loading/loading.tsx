import { LoadingState, ThingsLoading } from "./loading-context"

const haveAny = (things: ThingsLoading): boolean => {
  return Object.values(things).some((thing) => thing)
}

const findLoading = (thingsByKey: ReadonlyMap<string, ThingsLoading>): ReadonlyArray<string> => {
  const result: string[] = []
  for (const key of Array.from(thingsByKey.keys())) {
    const things = thingsByKey.get(key)
    if (!things) {
      continue
    }
    result.push(
      ...Object.entries(things)
        .filter(([, v]) => v)
        .map(([k]) => `${key}.${k}`)
    )
  }
  return result
}

export class LoadingGate {
  private readonly awaiting: {
    readonly fullScreen: Map<string, ThingsLoading>
    readonly overlay: Map<string, ThingsLoading>
  }
  private readonly onChange: (state: LoadingState) => void

  constructor(onChange: (state: LoadingState) => void) {
    this.awaiting = { fullScreen: new Map(), overlay: new Map() }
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
            console.log(
              "still loading:",
              findLoading(this.awaiting.fullScreen).concat(findLoading(this.awaiting.overlay)),
              {
                fullScreen: Object.fromEntries(this.awaiting.fullScreen),
                overlay: Object.fromEntries(this.awaiting.overlay),
              }
            )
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
    return Array.from(this.awaiting.fullScreen.values()).some((things) => haveAny(things))
  }

  loadingOverlay(): boolean {
    return Array.from(this.awaiting.overlay.values()).some((things) => haveAny(things))
  }

  setLoading(key: string, loading: ThingsLoading): void {
    this.setLoadingImpl("fullScreen", key, loading)
  }

  setLoadingOverlay(key: string, loading: ThingsLoading): void {
    this.setLoadingImpl("overlay", key, loading)
  }

  private setLoadingImpl(
    universeName: "fullScreen" | "overlay",
    key: string,
    thingsLoading: ThingsLoading
  ): void {
    const universe = this.awaiting[universeName]
    const awaiting = universe.get(key) || {}
    if (haveAny(thingsLoading) != haveAny(awaiting)) {
      console.log(`${universeName}Loading(${key}):`, { was: awaiting, is: thingsLoading })
      universe.set(key, thingsLoading)
    }
    this.onChange({
      setLoading: this.setLoading,
      loading: { fullScreen: this.loadingFullScreen(), overlay: this.loadingOverlay() },
      setLoadingOverlay: this.setLoadingOverlay,
    })
  }
}
