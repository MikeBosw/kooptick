export type InvoiceValuationFormula = {
  readonly expression: string
  readonly direction: "disbursement" | "chargeback"
}

export type InvoiceValuation = {
  readonly id: string
  readonly isDefault: boolean
  readonly formula: InvoiceValuationFormula
}

export type InvoiceValuationDefaults = {
  readonly disbursement: InvoiceValuation
  readonly chargeback: InvoiceValuation
}
