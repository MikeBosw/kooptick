import { FinancialsAndInvoices } from "./financials"

const BILL_COLUMNS = [
  "Bill No",
  "Vendor",
  "Bill Date",
  "Due Date",
  "Terms",
  "Mailing Address Line 1",
  "Mailing Address Line 2",
  "Mailing Address Line 3",
  "Mailing Address City",
  "Mailing Address Postal Code",
  "Mailing Address Country",
  "Mailing Address State",
  "Memo",
  "Expense Account", // had trailing and/or leading whitespace in the example Ed sent; he said it was ok to trim
  "Expense Description",
  "Expense Line Amount", // trimmed
  "Expense Billable Status",
  "Expense Markup Percent",
  "Expense Customer", // trimmed
  "Expense Class",
  "Expense Taxable",
  "Product/Service",
  "Product/Service Description",
  "Product/Service Quantity",
  "Product/Service Rate",
  "Product/Service Amount",
  "Product/Service Billable Status",
  "Product/Service Taxable",
  "Product/Service Markup Percent",
  "Billable Customer:Product/Service ",
  "Product/Service Class ",
  "Location",
  "Currency Code",
  "Exchange Rate",
] as const

const INVOICE_COLUMNS = [
  "Invoice No",
  "Customer", // trimmed
  "Invoice Date",
  "Due Date",
  "Shipping Date",
  "Ship Via",
  "Tracking no",
  "Terms",
  "Billing Address Line 1",
  "Billing Address Line 2",
  "Billing Address Line 3",
  "Billing Address City",
  "Billing Address Postal Code",
  "Billing Address Country",
  "Billing Address State",
  "Shipping Address Line 1",
  "Shipping Address Line 2",
  "Shipping Address Line 3",
  "Shipping Address City",
  "Shipping Address Postal Code",
  "Shipping Address Country",
  "Shipping Address State",
  "Memo",
  "Message displayed on invoice",
  "Email",
  "Shipping",
  "Sales Tax Code",
  "Sales Tax Amount",
  "Discount Amount",
  "Discount Percent",
  "Discount Account ",
  "Apply Tax After Discount",
  "Service Date",
  "Product/Service",
  "Product/Service Description",
  "Product/Service Quantity",
  "Product/Service Rate",
  "Product/Service Amount", // trimmed
  "Product/Service Taxable",
  "Product/Service Class",
  "Show Sub Total",
  "Deposit",
  "Location",
  "Custom Field Value (1)",
  "Custom Field Value (2)",
  "Custom Field Value (3)",
  "Currency Code",
  "Exchange Rate",
  "Print Status",
  "Email Status",
] as const

type BillColumns = typeof BILL_COLUMNS
type BillColumn = BillColumns[number]
type InvoiceColumns = typeof INVOICE_COLUMNS
type InvoiceColumn = InvoiceColumns[number]

type PopulatedBillColumn = Extract<
  BillColumn,
  | "Bill No"
  | "Vendor"
  | "Bill Date"
  | "Due Date"
  | "Expense Account"
  | "Expense Description"
  | "Expense Line Amount"
>

type PopulatedInvoiceColumn = Extract<
  InvoiceColumn,
  "Invoice No" | "Customer" | "Invoice Date" | "Memo" | "Product/Service" | "Product/Service Amount"
>

type BILLS_SHEET = {
  name: "Bills"
  columnNames: BillColumns
  comments: { [k in PopulatedBillColumn]: string }
}

type INVOICES_SHEET = {
  name: "Invoices"
  columnNames: InvoiceColumns
  comments: { [k in PopulatedInvoiceColumn]: string }
}

// The 0th version of our QuickBooks integration is simply to fill out a particular Excel template that Mike's
//  accountant Ed has been using to get data into QuickBooks. It's a template provided by (yet another) service,
//  https://quickbooks.intuit.com/app/apps/appdetails/exceltransactions/en-global/, which apparently facilitates
//  importing of spreadsheets into QuickBooks. I find it hard to believe that there isn't a way for Ed to avoid
//  using a random 3rd-party service just for this purpose, but I haven't played around with QuickBooks yet.
//  Link: https://docs.google.com/spreadsheets/d/167I7eWI_OuV07eLG-5HQuOe3AU7CU31R/edit#gid=2068335313
export const QUICKBOOKS: { bills: BILLS_SHEET; invoices: INVOICES_SHEET } = {
  bills: {
    name: "Bills",
    comments: {
      "Bill No": "the invoice number",
      Vendor: "the Kooptian's full name",
      "Bill Date": "the last day of the invoice's billing period",
      "Due Date": "the 15th of the month following the invoice's billing period",
      "Expense Account":
        "either 'Trust Liabilities', or 'Client Advances - Billables'; the former is for Check-ins, " +
        "Cleaning Fees, Platform Fee + Payment Processor, Sales Taxes, Management Fees; the latter is for activities",
      "Expense Description":
        "one of: Check-ins, Cleaning Fees, Platform Fee/Payment Processor, Sales Taxes, Management Fees, or Total of Various Amounts paid on client behalf",
      "Expense Line Amount":
        "the amount of the expense (Check-ins, Cleaning Fees, etc - see Expense Description)",
    },
    columnNames: BILL_COLUMNS,
  },
  invoices: {
    name: "Invoices",
    comments: {
      "Invoice No": "a number unique to the booking (and NOT to the invoice!)",
      Customer: "the platform, e.g., Booking.com, Airbnb, etc",
      "Invoice Date": "the start date of the booking",
      Memo: "one of: Check-In {start} to {end} at {property}, Cleaning Fee, Cancellation, Payment Processor, Platform Fee, Sales Taxes, or Management Fee",
      "Product/Service":
        "one of: Stay, Cleaning Fees Collected, Cleaning Fees Earned, Management Fee Collected, Management Fee Earned, Payment Processor Collected, Payment Processor Owed, Platform Fee Collected, Platform Fee Owed, Sales Tax Collected, Sales Tax Payable",
      "Product/Service Amount":
        "the amount of the Product/Service; negative for Collected, positive for Earned/Owed/Stay",
    },
    columnNames: INVOICE_COLUMNS,
  },
}

type Row<T extends readonly string[]> = {
  [Key in T[number]]: string | number | Date | undefined
}

type BillRow = Row<BillColumns>
type InvoiceRow = Row<InvoiceColumns>

function createRow<T extends readonly string[]>(columns: readonly [...T]): Row<T> {
  return Object.fromEntries(columns.map((column) => [column, undefined])) as Row<T>
}

export const toBillRows = (financials: FinancialsAndInvoices): BillRow[] => {
  const financialsAndBuckets = financials
  const result: BillRow[][] = Array.from(financials.financialsByBucket.entries()).map(
    ([invoiceId, financials]) => {
      const invoice = financialsAndBuckets.bucketById.get(invoiceId)
      if (!invoice) {
        // TODO: test that an error thrown here is handled gracefully
        throw new Error("programmer error: invoiceId not found in financialsAndBuckets.bucketById")
      }
      const empty: Omit<
        BillRow,
        "Expense Account" | "Expense Description" | "Expense Line Amount"
      > = createRow(BILL_COLUMNS)
      const billingPeriodEnd = invoice.intendedEndOfBookings
      if (!billingPeriodEnd) {
        throw new Error(
          `cannot proceed: billingPeriodEnd is undefined for invoice ${invoice.nameOrNumber}`
        )
      }
      const template: {
        [k in Extract<PopulatedBillColumn, "Bill No" | "Vendor" | "Bill Date" | "Due Date">]:
          | string
          | number
          | Date
      } = {
        "Bill No": invoice.nameOrNumber,
        Vendor: invoice.client.name,
        "Bill Date": billingPeriodEnd.clone().endOf("month").subtract("1", "day").toDate(),
        "Due Date": billingPeriodEnd.clone().endOf("month").add("14", "days").toDate(),
      }
      const checkIns: BillRow = {
        ...empty,
        ...template,
        "Expense Account": "Trust Liabilities",
        "Expense Description": "Check-ins",
        "Expense Line Amount": Math.round(financials.payoutCents * 100) / 10000,
      }
      const cleaningFees: BillRow = {
        ...empty,
        ...template,
        "Expense Account": "Trust Liabilities",
        "Expense Description": "Cleaning Fees",
        "Expense Line Amount": Math.round(-financials.cleaningFeeCents * 100) / 10000,
      }
      const middlemanFees: BillRow = {
        ...empty,
        ...template,
        "Expense Account": "Trust Liabilities",
        "Expense Description": "Platform Fee/Payment Processor",
        "Expense Line Amount":
          Math.round(-(financials.platformFeeCents + financials.paymentProcessingFeeCents) * 100) /
          10000,
      }
      const salesTaxes: BillRow = {
        ...empty,
        ...template,
        "Expense Account": "Trust Liabilities",
        "Expense Description": "Sales Taxes",
        "Expense Line Amount": Math.round(-financials.salesTaxCents * 100) / 10000,
      }
      const managementFees: BillRow = {
        ...empty,
        ...template,
        "Expense Account": "Trust Liabilities",
        "Expense Description": "Management Fees",
        "Expense Line Amount": Math.round(-financials.managementFeeCents * 100) / 10000,
      }
      const activities: BillRow = {
        ...empty,
        ...template,
        "Expense Account": "Client Advances - Billables",
        "Expense Description": "Total of Various Amounts paid on client behalf",
        "Expense Line Amount": Math.round(-financials.activityCents * 100) / 10000,
      }
      return [checkIns, cleaningFees, middlemanFees, salesTaxes, managementFees, activities].filter(
        (b) => b["Expense Line Amount"] !== 0
      )
    }
  )
  return result.reduce((acc, val) => acc.concat(val), [])
}

export const toInvoiceRows = (financials: FinancialsAndInvoices): InvoiceRow[] => {
  const financialsAndBuckets = financials
  const maxBookingsPerInvoice = Math.max(
    ...Array.from(financials.financialsByBucket.values()).map(
      (financials) => financials.bookings.length
    )
  )
  const result: InvoiceRow[][] = Array.from(financials.financialsByBucket.entries())
    .sortStable(
      (a, b) =>
        (financialsAndBuckets.bucketById.get(a[0])?.date || 0) -
        (financialsAndBuckets.bucketById.get(b[0])?.date || 0)
    )
    .map(([invoiceId, financials]) => {
      const invoice = financialsAndBuckets.bucketById.get(invoiceId)
      if (!invoice) {
        throw new Error("programmer error: invoiceId not found in financialsAndBuckets.bucketById")
      }
      const rows: InvoiceRow[] = [...financials.bookings]
        .sortStable((a, b) => a.checkIn.diff(b.checkIn))
        .map((booking, index) => {
          const empty: Omit<InvoiceRow, PopulatedInvoiceColumn> = createRow(INVOICE_COLUMNS)
          const template: Pick<InvoiceRow, "Invoice Date" | "Customer" | "Invoice No"> = {
            "Invoice Date": booking.checkIn.toDate(),
            Customer: booking.platform,
            "Invoice No":
              maxBookingsPerInvoice >= 10000
                ? booking.bookingId
                : invoice.invoiceNumber * 10000 + index,
          }
          const start = booking.checkIn.toDate().toLocaleDateString()
          const end = booking.checkOut.toDate().toLocaleDateString()
          const checkIn: InvoiceRow = {
            ...empty,
            ...template,
            Memo: `Check-In ${start} to ${end}`,
            "Product/Service": "Stay",
            "Product/Service Amount": Math.round(booking.payoutCents * 100) / 10000,
          }
          const cleaningFeeCollected: InvoiceRow = {
            ...empty,
            ...template,
            Memo: "Cleaning Fee",
            "Product/Service": "Cleaning Fees Collected",
            "Product/Service Amount": Math.round(-booking.cleaningFeeCents * 100) / 10000,
          }
          const cleaningFeeEarned: InvoiceRow = {
            ...empty,
            ...template,
            Memo: "Cleaning Fee",
            "Product/Service": "Cleaning Fees Earned",
            "Product/Service Amount": Math.round(booking.cleaningFeeCents * 100) / 10000,
          }
          const managementFeeCollected: InvoiceRow = {
            ...empty,
            ...template,
            Memo: "Management Fee",
            "Product/Service": "Management Fee Collected",
            "Product/Service Amount": Math.round(-booking.managementFeeCents * 100) / 10000,
          }
          const managementFeeEarned: InvoiceRow = {
            ...empty,
            ...template,
            Memo: "Management Fee",
            "Product/Service": "Management Fee Earned",
            "Product/Service Amount": Math.round(booking.managementFeeCents * 100) / 10000,
          }
          const paymentProcessorCollected: InvoiceRow = {
            ...empty,
            ...template,
            Memo: "Payment Processor",
            "Product/Service": "Payment Processor Collected",
            "Product/Service Amount": Math.round(-booking.paymentProcessingFeeCents * 100) / 10000,
          }
          const paymentProcessorOwed: InvoiceRow = {
            ...empty,
            ...template,
            Memo: "Payment Processor",
            "Product/Service": "Payment Processor Owed",
            "Product/Service Amount": Math.round(booking.paymentProcessingFeeCents * 100) / 10000,
          }
          const platformFeeCollected: InvoiceRow = {
            ...empty,
            ...template,
            Memo: "Platform Fee",
            "Product/Service": "Platform Fee Collected",
            "Product/Service Amount": Math.round(-booking.platformFeeCents * 100) / 10000,
          }
          const platformFeeOwed: InvoiceRow = {
            ...empty,
            ...template,
            Memo: "Platform Fee",
            "Product/Service": "Platform Fee Owed",
            "Product/Service Amount": Math.round(booking.platformFeeCents * 100) / 10000,
          }
          const salesTaxCollected: InvoiceRow = {
            ...empty,
            ...template,
            Memo: "Sales Taxes",
            "Product/Service": "Sales Tax Collected",
            "Product/Service Amount": Math.round(booking.salesTaxCents * 100) / 10000,
          }
          const salesTaxPayable: InvoiceRow = {
            ...empty,
            ...template,
            Memo: "Sales Taxes",
            "Product/Service": "Sales Tax Payable",
            "Product/Service Amount": Math.round(-booking.salesTaxCents * 100) / 10000,
          }
          return [
            checkIn,
            cleaningFeeEarned,
            cleaningFeeCollected,
            managementFeeEarned,
            managementFeeCollected,
            paymentProcessorOwed,
            paymentProcessorCollected,
            platformFeeOwed,
            platformFeeCollected,
            salesTaxPayable,
            salesTaxCollected,
          ].filter((b) => b["Product/Service Amount"] !== 0)
        })
        .reduce((acc, val) => acc.concat(val), [])
      return rows
    })
  return result.reduce((acc, val) => acc.concat(val), [])
}
