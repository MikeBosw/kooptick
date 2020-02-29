export interface ManagementFeeFormulaStub {
  readonly userId: string
  readonly percentage: number
}

export interface ManagementFeeFormula extends ManagementFeeFormulaStub {
  readonly id: string
}

export interface ManagementFeeFormulaFromHoom {
  readonly id: string
  readonly user: string
  readonly percentage: string
}
