export type KooptianPrefs = {
  invoices: {
    directions: {
      chargeback: boolean
      disbursement: boolean
    }
    logo?: string
  }
  views?: {
    invoiceEditor: {
      hasEverEditedManagementFee: boolean
      hasEverEditedLogo: boolean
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
  }
}
