import { ManagementFeeFormula } from '../preference/ManagementFeeFormula'

export interface InvoiceClient {
  readonly id: string
  readonly firstName: string
  readonly email: string
  readonly address: string
  readonly lastName: string
  readonly phoneNumber: string
  readonly userId: string
  readonly managementFeeFormula?: ManagementFeeFormula
}
