import InvoiceComposite from "../../entity/invoice-composite"
import { joinTheTruthy } from "../text/text"
import Kooptian from "../../entity/kooptian"
import download from "../download/download"
import { JOOPTICK_URL } from "../jt/jt"
import { computeNamedFees } from "../invoice/invoice-computation"
import { pluralizeFee } from "../../entity/booking-valuation"
import { computePayoutCents } from "../invoice/booking-computation"

type InvoicePdfLineItem = {
  readonly name: string
  readonly quantity: number
  readonly unitCostCents: number
}

type InvoicePdf = {
  readonly from: string
  readonly to: string
  readonly logo: string
  readonly date: string
  readonly items: readonly InvoicePdfLineItem[]
}

const toInvoicePdf = (kooptian: Kooptian, invoice: InvoiceComposite, logo?: string): InvoicePdf => {
  const clientGets = (n: number): number => {
    return (invoice && invoice.valuation.formula.direction === "disbursement" ? -1 : 1) * n
  }
  const kooptianGets = (n: number): number => {
    return (invoice && invoice.valuation.formula.direction === "disbursement" ? 1 : -1) * n
  }
  const lineItemsNameCents: [string, number][] = computeNamedFees(invoice)
    .filter(({ fee }) => !fee.advanced && !fee.omitFromIncomeExplanation)
    .map(
      ({ fee, cents }) =>
        [
          invoice.bookings.length > 1 ? pluralizeFee(fee) : fee.displayName,
          kooptianGets(cents),
        ] as [string, number]
    )
    .concat(
      invoice.activities.map(({ name, costCents }) => [
        name,
        (costCents > 0 ? kooptianGets : clientGets)(costCents),
      ])
    )
    .concat(
      invoice.bookings.map((booking) => {
        const { valuation, context } = booking
        return ["Check-In", clientGets(computePayoutCents(booking, valuation, context))] as [
          string,
          number
        ]
      })
    )
  return {
    from: joinTheTruthy([kooptian.given_name, kooptian.family_name]),
    to: joinTheTruthy([invoice.client.firstName, invoice.client.lastName]),
    items: lineItemsNameCents.map(([name, cents]) => ({
      name,
      quantity: 1,
      unitCostCents: cents,
    })),
    date: new Date().toLocaleDateString(),
    logo: logo || "",
  }
}

export const downloadPdf = async (
  kooptian: Kooptian,
  invoice: InvoiceComposite,
  logo: string | undefined
): Promise<void> => {
  const body = JSON.stringify(toInvoicePdf(kooptian, invoice, logo))
  const params = {
    method: "POST",
    body,
    headers: {
      "Content-Type": "application/json",
    },
  }
  const url = `${JOOPTICK_URL}/api/v1/pdf`
  const result = await fetch(url, params)
  const blob = await result.blob()
  download(blob, `${invoice.name}.pdf`)
}
