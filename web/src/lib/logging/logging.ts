import moment, { Moment } from "moment/moment"

const lastLogggedByKey = new Map<string, Moment | undefined>()

class LogOnceEvery {
  readonly atMostOnceEveryMs: number
  readonly key: string

  constructor(key: string, atMostOnceEveryMs: number) {
    this.key = key
    this.atMostOnceEveryMs = atMostOnceEveryMs
  }

  log(msg: readonly unknown[]): void {
    const lastLogged = lastLogggedByKey.get(this.key)
    if (lastLogged === undefined) {
      lastLogggedByKey.set(this.key, moment())
      console.log(...msg)
      return
    }
    if (moment().diff(lastLogged) < this.atMostOnceEveryMs) {
      return
    }
    lastLogggedByKey.set(this.key, moment())
    console.log(...msg)
  }
}

export const logger = (key: string) => ({
  atMostOnceEvery: (ms: number) => ({
    log: (...msg: readonly unknown[]) => new LogOnceEvery(key, ms).log(msg),
  }),
})
