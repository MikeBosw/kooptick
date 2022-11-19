import Kooptian from "../../entity/kooptian"
import JsonSafe from "../json-safe"
import { KtgClient } from "../ktg/ktg"
import { useSendAlert } from "../data/alert-ops"

export type Alert = {
  readonly message: string
  readonly timestamp: number
  readonly severity: Severity
}

export type AlertState = {
  readonly alerts: ReadonlyArray<Alert>
  readonly alerter: Alerter
}

type Severity = "info" | "error"

let alerts: Alert[] = []

export class Alerter {
  private readonly onChange: (alerts: ReadonlyArray<Alert>) => void
  private readonly adminAlertById: Map<string, Alert> = new Map()
  private readonly getKooptian: () => Kooptian | undefined
  private readonly getKtg: () => KtgClient | undefined

  constructor(
    onChange: (alerts: ReadonlyArray<Alert>) => void,
    getKooptian: () => Kooptian | undefined,
    getKtg: () => KtgClient | undefined
  ) {
    this.onChange = onChange
    this.getKooptian = getKooptian
    this.getKtg = getKtg
  }

  tellKooptian(message: string, severity: Severity = "error"): void {
    if (severity === "error") {
      console.error(message)
    }
    if (alerts.find((a) => a.message === message)) {
      // they already know
      return
    }
    alerts = [...alerts, { message, severity, timestamp: new Date().getTime() }]
    this.onChange(alerts)
  }

  tellAdmin(key: string, message: string, error?: Error): void {
    if (this.adminAlertById.has(key)) {
      return
    }
    const ktg = this.getKtg()
    const kooptian = this.getKooptian()
    if (!ktg || !kooptian) {
      return
    }
    const alert: Alert = {
      message: message,
      severity: "error",
      timestamp: new Date().getTime(),
    }
    this.adminAlertById.set(key, alert)
    useSendAlert(kooptian, ktg)(alert, error).catch((e) => {
      console.error("could not send alert", alert, "due to error:", e)
      this.adminAlertById.delete(key)
    })
  }

  clearAlert(alert: Alert): void {
    alerts = alerts.filter((a) => a !== alert)
    this.onChange(alerts)
  }
}

let INSTANCE: Alerter = new Alerter(
  () => undefined,
  () => undefined,
  () => undefined
)

export const createAlerter = (
  onChange: (alerts: ReadonlyArray<Alert>) => void,
  getKooptian: () => Kooptian | undefined,
  getKtg: () => KtgClient | undefined
): Alerter => {
  INSTANCE = new Alerter(onChange, getKooptian, getKtg)
  return INSTANCE
}

export const alerter = (): Alerter => {
  return INSTANCE
}

export class AlertError extends Error {
  public readonly message: string
  public readonly key: string
  public readonly cause?: Error

  constructor(key: string, message: string, cause?: Error) {
    super(`error: ${key}: ${message}${cause ? `; ${JsonSafe.stringify(cause)}` : ""}`)
    this.key = key
    this.message = message
    this.cause = cause
  }
}
