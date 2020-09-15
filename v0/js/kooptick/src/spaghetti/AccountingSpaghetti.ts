import { Invoice, InvoiceClientFromStreem } from '../services/accountant'
import { AccountingState, defaultAccountingState } from '../context/AccountingContext'

export class AccountingSpaghetti {
  private state: AccountingState = defaultAccountingState()
  private readonly onChange: () => void

  constructor(onChange: () => void) {
    this.setInvoices = this.setInvoices.bind(this)
    this.setInvoiceClients = this.setInvoiceClients.bind(this)
    this.clear = this.clear.bind(this)
    this.onChange = onChange
  }

  setInvoices(invoices: Invoice[]) {
    const newState = {
      invoices: [...invoices],
      invoicesLoaded: true,
      invoiceClients: this.state.invoiceClients,
      invoiceClientsLoaded: this.state.invoiceClientsLoaded
    }
    if (JSON.stringify(newState) === JSON.stringify(this.state)) {
      return
    }
    console.log('invoices updated:', invoices)
    this.state = newState
    this.onChange()
  }

  setInvoiceClients(invoiceClients: InvoiceClientFromStreem[]) {
    const newState = {
      invoices: this.state.invoices,
      invoicesLoaded: this.state.invoicesLoaded,
      invoiceClients: [...invoiceClients],
      invoiceClientsLoaded: true
    }
    if (JSON.stringify(newState) === JSON.stringify(this.state)) {
      return
    }
    console.log('invoice clients updated:', invoiceClients)
    this.state = newState
    this.onChange()
  }

  getState() {
    return this.state
  }

  clear() {
    this.state = defaultAccountingState()
    console.log('invoices updated:', [])
    this.onChange()
  }
}
