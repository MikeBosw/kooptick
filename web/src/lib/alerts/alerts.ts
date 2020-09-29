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

  constructor(onChange: (alerts: ReadonlyArray<Alert>) => void) {
    this.onChange = onChange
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

  clearAlert(alert: Alert): void {
    alerts = alerts.filter((a) => a !== alert)
    this.onChange(alerts)
  }
}
