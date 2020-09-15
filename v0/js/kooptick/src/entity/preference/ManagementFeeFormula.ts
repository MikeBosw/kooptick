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

export interface ManagementFeeFormulaFromStreem {
  readonly id: string
  readonly percentage: number
  readonly user_id: string
}

export const DEFAULT_FEE_PERCENTAGE = 20
