export type InvoiceEditorViewPrefs = {
  hasEverEditedManagementFee: boolean
  hasEverEditedLogo: boolean
  hasEverSeenWelcomePopUp?: boolean
}

export type ViewPrefs = {
  invoiceEditor: InvoiceEditorViewPrefs
}

export type KooptianPrefs = {
  invoices: {
    directions: {
      chargeback: boolean
      disbursement: boolean
    }
    logoFromBlob?: boolean
    logo?: string
    batchCreation?: {
      per: "client" | "realty"
    }
  }
  realties: {
    cleaningFeeCents: number
  }
  clients: {
    managementRate: number
  }
  views?: ViewPrefs
  subscription?: {
    takeTheTour: boolean
  }
  i18n?: {
    currency: {
      // BCP 47 language tag
      locale: string
      // ISO 4217 currency code
      code: string
    }
  }
}

export const createEmptyKooptianPrefs = (): KooptianPrefs => {
  return {
    invoices: {
      directions: {
        disbursement: false,
        chargeback: false,
      },
    },
    views: {
      invoiceEditor: {
        hasEverEditedManagementFee: false,
        hasEverEditedLogo: false,
      },
    },
    clients: {
      managementRate: 0.2,
    },
    realties: {
      cleaningFeeCents: 12500,
    },
  }
}
