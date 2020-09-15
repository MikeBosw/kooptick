import React from 'react'
import { Invoice, InvoiceClientFromStreem } from '../services/accountant'

export type AccountingState = {
  readonly invoices: ReadonlyArray<Invoice>
  readonly invoiceClients: ReadonlyArray<InvoiceClientFromStreem>
  readonly invoicesLoaded: boolean
  readonly invoiceClientsLoaded: boolean
}

export const defaultAccountingState: () => AccountingState = () => ({
  invoices: [],
  invoiceClients: [],
  invoicesLoaded: false,
  invoiceClientsLoaded: false
})

export const AccountingContext: React.Context<AccountingState> = React.createContext(
  defaultAccountingState()
)
export const AccountingProvider = AccountingContext.Provider
export const AccountingConsumer = AccountingContext.Consumer
