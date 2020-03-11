import { ManagementFeeFormula } from '../preference/ManagementFeeFormula'

export interface InvoiceClient {
  readonly id: string
  readonly firstName: string
  readonly email: string
  readonly address: string
  readonly lastName: string
  readonly phoneNumber: string
  readonly userId: string
  readonly invoiceDirection: 'payout' | 'charge'
  readonly managementFeeFormula?: ManagementFeeFormula
}

export const fullNameOf = (client: InvoiceClient) => {
  return `${client.firstName} ${client.lastName}`
}
