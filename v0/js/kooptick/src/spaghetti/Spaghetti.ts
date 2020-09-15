import { AuthSpaghetti } from './AuthSpaghetti'
import { RealtySpaghetti } from './RealtySpaghetti'
import { Realty } from '../services/realtor'
import { AuthState } from '../context/AuthContext'
import { RealtyState } from '../context/RealtyContext'
import { IntegrationSpaghetti } from './IntegrationSpaghetti'
import { IntegrationState } from '../context/IntegrationContext'
import { Integration } from '../services/integrator'
import { Invoice, InvoiceClientFromStreem } from '../services/accountant'
import { AccountingSpaghetti } from './AccountingSpaghetti'
import { AccountingState } from '../context/AccountingContext'
import { Booking } from '../entity/realty/Booking'

/**
 * Global, stateful context for the entire app.
 *
 * So named because it's the component that puts us most at risk of spaghetti code.
 *
 * I wrote this before learning about React hooks.
 */
export class Spaghetti {
  /**
   * For future reference... here is important context without which Spaghetti won't make sense.
   * We're using React's context feature to update the entire component tree every time anything in
   * this class changes. The way React's context feature detects changes is very simply: it checks
   * whether the previous value is the same exact object in memory as the current one. If we want to
   * force an update, then, we must give React a new instance of Spaghetti every time Spaghetti
   * changes.
   */
  private readonly authSpaghetti: AuthSpaghetti
  private readonly realtySpaghetti: RealtySpaghetti
  private readonly accountingSpaghetti: AccountingSpaghetti
  private readonly integrationSpaghetti: IntegrationSpaghetti
  private readonly onChange: (spaghetti: Spaghetti) => void

  constructor(
    onChange: (spaghetti: Spaghetti) => void,
    authSpaghetti?: AuthSpaghetti,
    realtySpaghetti?: RealtySpaghetti,
    integrationSpaghetti?: IntegrationSpaghetti,
    accountingSpaghetti?: AccountingSpaghetti
  ) {
    this.clone = this.clone.bind(this)
    const childOnChange = () => {
      onChange(this.clone())
    }
    this.authSpaghetti = authSpaghetti || new AuthSpaghetti(childOnChange)
    this.realtySpaghetti = realtySpaghetti || new RealtySpaghetti(childOnChange)
    this.integrationSpaghetti = integrationSpaghetti || new IntegrationSpaghetti(childOnChange)
    this.accountingSpaghetti = accountingSpaghetti || new AccountingSpaghetti(childOnChange)
  }

  private clone(): Spaghetti {
    return new Spaghetti(
      this.onChange,
      this.authSpaghetti,
      this.realtySpaghetti,
      this.integrationSpaghetti,
      this.accountingSpaghetti
    )
  }

  onAuth(authState: AuthState) {
    this.authSpaghetti.setState(authState)
  }

  setRealties(realties: Realty[]) {
    this.realtySpaghetti.setRealties(realties)
  }

  setBookings(bookings: ReadonlyArray<Booking>) {
    this.realtySpaghetti.setBookings(bookings)
  }

  setInvoices(invoices: Invoice[]) {
    this.accountingSpaghetti.setInvoices(invoices)
  }

  setInvoiceClients(invoiceClients: InvoiceClientFromStreem[]) {
    this.accountingSpaghetti.setInvoiceClients(invoiceClients)
  }

  setIntegrations(integrations: Integration[]) {
    this.integrationSpaghetti.setIntegrations(integrations)
  }

  onSignOut() {
    this.realtySpaghetti.clear()
    this.authSpaghetti.clear()
    this.integrationSpaghetti.clear()
    this.accountingSpaghetti.clear()
  }

  getAuth(): AuthState {
    return this.authSpaghetti.getState()
  }

  getRealty(): RealtyState {
    return this.realtySpaghetti.getState()
  }

  getIntegrations(): IntegrationState {
    return this.integrationSpaghetti.getState()
  }

  getAccounting(): AccountingState {
    return this.accountingSpaghetti.getState()
  }
}
