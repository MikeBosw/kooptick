export type InvoiceValuationFormula = {
  readonly expression: string
  readonly direction: "payout" | "chargeback"
}

export type InvoiceValuation = {
  readonly id: string
  readonly isDefault: boolean
  readonly formula: InvoiceValuationFormula
}
