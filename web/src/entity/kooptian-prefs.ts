export type KooptianPrefs = {
  invoices: {
    directions: {
      chargeback: boolean
      disbursement: boolean
    }
  }
  views?: {
    invoiceEditor: {
      hasEverEditedManagementFee: boolean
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
      },
    },
  }
}
