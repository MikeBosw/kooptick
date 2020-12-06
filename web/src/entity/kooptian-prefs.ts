export type KooptianPrefs = {
  invoices: {
    directions: {
      chargeback: boolean
      disbursement: boolean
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
  }
}
