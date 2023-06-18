import InvoiceComposite from "../../entity/invoice-composite"
import { joinTheTruthy } from "../text/text"
import Kooptian from "../../entity/kooptian"
import download from "../download/download"
import { JOOPTICK_URL } from "../jt/jt"
import {
  computePayoutCents,
  REGULATORY_AND_PLATFORM_FEES,
  TAXES,
  TAXES_FOR_PDF,
  WITHHOLDING_TOGGLE,
} from "../invoice/booking-computation"
import Arrays from "../arrays"
import BookingComposite from "../../entity/booking-composite"
import ActivityComposite from "../../entity/activity-composite"
import { Env } from "../env/env"
import { centsToDollarString } from "../money/money"
import { computeInvoiceAmountCentsNoCache } from "../invoice/invoice-computation"
import { Alerter } from "../alerts/alerts"
import { BookingNamedFee, createBookingFee } from "../../entity/booking-valuation"

const DEBUG_PDF = Env.getStoredBoolean("DEBUG_PDF")

// We don't include this in the booking valuation formula by default because it's not used by the UX
// and I see some performance issues that may be related to computation of fees.
let TAXES_FOR_PDF_FEE: BookingNamedFee

type InvoiceLineItem = {
  readonly name: string
  readonly cents: number
  readonly description?: string
}

type InvoicePdfLineItem = {
  readonly name: string
  readonly quantity: number
  readonly unitCostCents: number
  readonly description?: string
}

export type InvoicePdf = {
  readonly from: string
  readonly to: string
  readonly logo: string
  readonly date: string
  readonly items: readonly InvoicePdfLineItem[]
}

Arrays.extend()

export const toInvoicePdf = (
  kooptian: Kooptian,
  invoice: InvoiceComposite,
  alerter: Alerter,
  logo?: string
): InvoicePdf => {
  if (TAXES_FOR_PDF_FEE === undefined) {
    // for the life of me I don't know why, maybe this is necessary to avoid a circular dependency.
    // but when we initialized TAXES_FOR_PDF_FEE in the global scope, Netlify build failed, even
    // though local production-mode build succeeded.
    TAXES_FOR_PDF_FEE = createBookingFee({
      kind: "fee-kooptian",
      displayName: "Taxes",
      id: TAXES_FOR_PDF,
      expression: `(${TAXES} + ${REGULATORY_AND_PLATFORM_FEES}) - (${WITHHOLDING_TOGGLE} * (${TAXES} + ${REGULATORY_AND_PLATFORM_FEES}))`,
      description: "Regulatory and platform fees paid by the guest, if any.",
      overridable: true,
      omitFromIncomeExplanation: true,
      omitFromClientExplanation: true,
      indelible: true,
      valueFormat: "dollar",
      mustShowInPdfIfNonZero: true,
    })
  }
  const clientGets = (n: number): number => {
    return (invoice && invoice.valuation.formula.direction === "disbursement" ? -1 : 1) * n
  }
  const kooptianGets = (n: number): number => {
    return (invoice && invoice.valuation.formula.direction === "disbursement" ? 1 : -1) * n
  }
  const debugInfoByBookingId: {
    [bookingId: string]: {
      allFeeExpressions: Record<string, string>
      booking: string
      payoutCents: number
      feesDefaultSumCents: number
      expectedFeesSumCents: number
      allFeesAvailable: Record<string, number | undefined>
      incomeCents: number
      feesUsed: readonly InvoiceLineItem[]
    }
  } = {}
  const lineItemsNameCents: InvoiceLineItem[] = (
    [] as ReadonlyArray<BookingComposite | ActivityComposite>
  )
    .concat(invoice.bookings)
    .concat(invoice.activities)
    .sortStable((a, b) => {
      // all activities (one-off items) come after all bookings
      const byKind = -1 * a.kind.localeCompare(b.kind)
      if (byKind !== 0) {
        return byKind
      }
      const byRealty = a.realty.name.localeCompare(b.realty.name)
      if (byRealty !== 0) {
        return byRealty
      }
      const aTs: number = a.kind === "bookingComposite" ? a.startTs : a.happenedTs
      const bTs: number = b.kind === "bookingComposite" ? b.startTs : b.happenedTs
      return aTs < bTs ? -1 : aTs > bTs ? 1 : 0
    })
    .map((activityOrBooking) => {
      if (activityOrBooking.kind === "activityComposite") {
        const { costCents, name: activityName } = activityOrBooking
        const happened = new Date(activityOrBooking.happenedTs)
        const name = `${happened.getMonth() + 1}/${happened.getDate()} ${activityName}`
        const cents = (costCents > 0 ? kooptianGets : clientGets)(Math.abs(costCents))
        return [
          {
            name,
            cents,
            description: activityOrBooking.realty.name,
          },
        ]
      }
      const booking = activityOrBooking
      const { valuation: valuationAsGiven, context } = booking
      const valuation =
        (valuationAsGiven.netIncome.codeVersion || 0) >= 4
          ? valuationAsGiven.withNewFee(TAXES_FOR_PDF_FEE)
          : valuationAsGiven
      const start = new Date(booking.startTs)
      const end = new Date(booking.endTs)
      const checkInDate = `${start.getMonth() + 1}/${start.getDate()}`
      const checkOutDate = `${end.getMonth() + 1}/${end.getDate()}`
      const payoutCents = computePayoutCents(booking, valuation, context)
      const incomeCents = valuation.computeIncomeCents(booking, context)
      const feesDefault: readonly InvoiceLineItem[] = valuation.namedFees
        .filter(
          (fee) =>
            (!fee.advanced && !fee.omitFromIncomeExplanation && !fee.omitFromClientExplanation) ||
            fee.mustShowInPdfIfNonZero
        )
        .filter((fee) => {
          const cents = valuation.computeFeeCents(fee.getId(), booking, context)
          const skip = cents !== undefined && Math.round(cents) !== 0
          if (DEBUG_PDF) {
            if (skip) {
              console.log("skipping fee because it computes to 0", { fee })
            } else {
              console.log("including fee because it computes to non-0", { fee })
            }
          }
          return skip
        })
        .filter((fee) => {
          const incomeCentsWithoutThisFee = valuation
            .withFeeOverride(fee, { value: 0 })
            .computeIncomeCents(booking, context)
          if (DEBUG_PDF) {
            if (fee.mustShowInPdfIfNonZero) {
              console.log("must show fee because it is marked as such", {
                incomeCents,
                incomeCentsWithoutThisFee,
                fee,
              })
            } else if (incomeCents === incomeCentsWithoutThisFee) {
              console.log("safe to skip fee because it makes no difference to the income", {
                incomeCents,
                incomeCentsWithoutThisFee,
                fee,
              })
            } else {
              console.log("must include fee because it changes the income", {
                incomeCents,
                incomeCentsWithoutThisFee,
                fee,
              })
            }
          }
          // if this fee makes no difference to the income, don't show it unless it's obligatory
          return fee.mustShowInPdfIfNonZero || incomeCents !== incomeCentsWithoutThisFee
        })
        .map((fee) => {
          const cents = kooptianGets(valuation.computeFeeCents(fee.getId(), booking, context) || 0)
          const name = `${fee.displayNameForPdf || fee.displayName}`
          return { name, cents }
        })
      const feesDefaultSumCents = Math.round(
        feesDefault
          .map((fee) => fee.cents)
          .reduce((a, b) => Math.round(a * 10000) / 10000 + Math.round(b * 10000) / 10000, 0)
      )
      const expectedFeesSumCents = Math.round(
        Math.round(payoutCents * 1000) / 1000 - Math.round(incomeCents * 1000) / 1000
      )
      const fees: string[] = []
      const allFeesAvailable: Record<string, number | undefined> = {}
      const allFeeExpressions: Record<string, string> = {}
      valuation.namedFees.forEach((fee) => {
        allFeesAvailable[fee.getId()] = valuation.computeFeeCents(fee.getId(), booking, context)
        if (fee.kind === "fee-kooptian") {
          allFeeExpressions[fee.getId()] = fee.expression
        } else {
          allFeeExpressions[fee.getId()] = fee.getId()
        }
      })
      const debugInfo = {
        feesDefaultSumCents,
        expectedFeesSumCents,
        feesUsed: feesDefault,
        allFeesAvailable,
        allFeeExpressions,
        booking: booking.name,
        payoutCents,
        incomeCents,
      }
      debugInfoByBookingId[booking.id] = debugInfo
      if (feesDefaultSumCents !== expectedFeesSumCents) {
        console.info(
          "rolling all fees into one bucket because they don't add up, " +
            `booking = ${booking.id} v${booking.revision}, invoice = ${invoice.id}`,
          debugInfo
        )
        if (DEBUG_PDF && Env.browser) {
          const global = window as unknown as { fees?: unknown; expressions?: unknown }
          global.fees = allFeesAvailable
          global.expressions = allFeeExpressions
        }
        fees.push(
          `Fees (cleaning, management, etc.) of ${centsToDollarString(
            kooptianGets(Math.round(expectedFeesSumCents))
          )}`
        )
      } else {
        fees.push(...feesDefault.map((fee) => `${fee.name}: ${centsToDollarString(fee.cents)}`))
        if (Math.round(payoutCents - expectedFeesSumCents) !== Math.round(incomeCents)) {
          fees.push(
            "Rounding: " +
              centsToDollarString(
                Math.round(incomeCents) - Math.round(payoutCents - expectedFeesSumCents)
              )
          )
        }
      }
      const description = `${activityOrBooking.realty.name}, payout of ${centsToDollarString(
        payoutCents
      )}\n${fees.join(", ")}`
      const result: InvoiceLineItem[] = [
        {
          name: `${
            clientGets(incomeCents) === 0 ? "Cancellation" : "Check-In"
          } ${checkInDate} to ${checkOutDate}`,
          cents: clientGets(incomeCents),
          description,
        },
      ]
      return result
    })
    .reduce((a, b) => a.concat(b), [])

  // rounding can cause the total to be off. the more line items we have the more likely this is.
  // compute the rounding error and adjust accordingly.
  const totalCentsPdf = lineItemsNameCents.map((item) => item.cents).reduce((a, b) => a + b, 0)
  const totalCentsPdfRounded = lineItemsNameCents
    .map((item) => {
      const sign = item.cents < 0 ? -1 : 1
      return sign * Math.round(Math.abs(item.cents))
    })
    .reduce((a, b) => a + b, 0)
  const totalCentsExpected = computeInvoiceAmountCentsNoCache(invoice)
  if (totalCentsPdf !== totalCentsPdfRounded) {
    const roundingAdjustment = totalCentsPdf - totalCentsPdfRounded
    if (Math.round(roundingAdjustment)) {
      lineItemsNameCents.push({
        name: "Adjustment due to rounding",
        cents: roundingAdjustment,
      })
    }
    if (roundingAdjustment > 25) {
      alerter.alertAdmin(
        "Invoice PDF rounding error is greater than 25 cents",
        `invoice ${invoice.id} v${invoice.revision}`,
        { totalCents: totalCentsPdf, totalCentsExpected }
      )
    } else if (
      Math.abs(totalCentsExpected) > 1000 &&
      roundingAdjustment / Math.abs(totalCentsExpected) > 0.001
    ) {
      alerter.alertAdmin(
        "Invoice PDF rounding error is greater than 0.1%",
        `invoice ${invoice.id} v${invoice.revision}`,
        { totalCents: totalCentsPdf, totalCentsExpected }
      )
      if (roundingAdjustment / Math.abs(totalCentsExpected)) {
        alerter.tellKooptian(
          `There may be a problem with the PDF for ${invoice.name}.` +
            "Please check the PDF and contact help@kooptick.com if so."
        )
      }
    }
  }

  // sanity check: compare to what the UX displays and alert if there's a big difference
  const totalCentsDiff = Math.abs(Math.abs(totalCentsExpected) - Math.abs(totalCentsPdf))
  if (
    totalCentsDiff > 100 ||
    (totalCentsDiff > 5 && totalCentsDiff / (Math.abs(totalCentsExpected) || 1) > 0.0001)
  ) {
    alerter.alertAdmin(
      "Invoice PDF total differs from the UX total beyond reasonable threshold",
      `invoice ${invoice.id} v${invoice.revision}`,
      { totalCents: totalCentsPdf, totalCentsExpected, totalCentsDiff }
    )
  }

  const pdf = {
    from: joinTheTruthy([kooptian.given_name, kooptian.family_name]),
    to: joinTheTruthy([invoice.client.firstName, invoice.client.lastName]),
    items: lineItemsNameCents.map(({ name, cents, description }) => ({
      name,
      quantity: 1,
      unitCostCents: cents,
      description,
    })),
    date: new Date().toLocaleDateString(),
    logo: logo || "",
  }
  if (DEBUG_PDF && Env.browser) {
    const global = window as unknown as { pdf?: unknown; pdfChecks?: unknown }
    global.pdf = pdf
    global.pdfChecks = {
      totalCentsExpected,
      totalCentsPdf,
      totalCentsPdfRounded,
      totalCentsDiff,
      lineItemsNameCents,
      debugInfoByBookingId,
    }
  }
  return pdf
}

export const downloadPdf = async (
  kooptian: Kooptian,
  invoice: InvoiceComposite,
  alerter: Alerter,
  logo: string | undefined
): Promise<void> => {
  const body = JSON.stringify(toInvoicePdf(kooptian, invoice, alerter, logo))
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
