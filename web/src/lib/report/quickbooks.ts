import { FinancialsAndBuckets } from "./financials"

type BILLS_COLUMN =
  | "Bill No"
  | "Vendor"
  | "Bill Date"
  | "Due Date"
  | "Terms"
  | "Mailing Address Line 1"
  | "Mailing Address Line 2"
  | "Mailing Address Line 3"
  | "Mailing Address City"
  | "Mailing Address Postal Code"
  | "Mailing Address Country"
  | "Mailing Address State"
  | "Memo"
  | "Expense Account" // the example Ed gave us had a trailing space: "Expense Account "; ok to trim?
  | "Expense Description"
  | "Expense Line Amount" // the example Ed gave us had spaces: " Expense Line Amount "; ok to trim?
  | "Expense Billable Status"
  | "Expense Markup Percent"
  | "Expense Customer" // the example Ed gave us had a trailing space; ok to trim?
  | "Expense Class"
  | "Expense Taxable"
  | "Product/Service"
  | "Product/Service Description"
  | "Product/Service Quantity"
  | "Product/Service Rate"
  | "Product/Service Amount"
  | "Product/Service Billable Status"
  | "Product/Service Taxable"
  | "Product/Service Markup Percent"
  | "Billable Customer:Product/Service "
  | "Product/Service Class "
  | "Location"
  | "Currency Code"
  | "Exchange Rate"

type INVOICE_COLUMN =
  | "Invoice No"
  | "Customer" // had a trailing space in the original
  | "Invoice Date"
  | "Due Date"
  | "Shipping Date"
  | "Ship Via"
  | "Tracking no"
  | "Terms"
  | "Billing Address Line 1"
  | "Billing Address Line 2"
  | "Billing Address Line 3"
  | "Billing Address City"
  | "Billing Address Postal Code"
  | "Billing Address Country"
  | "Billing Address State"
  | "Shipping Address Line 1"
  | "Shipping Address Line 2"
  | "Shipping Address Line 3"
  | "Shipping Address City"
  | "Shipping Address Postal Code"
  | "Shipping Address Country"
  | "Shipping Address State"
  | "Memo"
  | "Message displayed on invoice"
  | "Email"
  | "Shipping"
  | "Sales Tax Code"
  | "Sales Tax Amount"
  | "Discount Amount"
  | "Discount Percent"
  | "Discount Account "
  | "Apply Tax After Discount"
  | "Service Date"
  | "Product/Service"
  | "Product/Service Description"
  | "Product/Service Quantity"
  | "Product/Service Rate"
  | "Product/Service Amount" // this value had a leading and trailing space in Ed's example sheet. ok to trim?
  | "Product/Service Taxable"
  | "Product/Service Class"
  | "Show Sub Total"
  | "Deposit"
  | "Location"
  | "Custom Field Value (1)"
  | "Custom Field Value (2)"
  | "Custom Field Value (3)"
  | "Currency Code"
  | "Exchange Rate"
  | "Print Status"
  | "Email Status"

type BILLS_SHEET = {
  name: "Bills"
  columnNames: BILLS_COLUMN[]
  comments: { [k in BILLS_COLUMN]?: string }
}
type INVOICES_SHEET = {
  name: "Invoices"
  columnNames: INVOICE_COLUMN[]
  comments: { [k in INVOICE_COLUMN]?: string }
}

// The 0th version of our QuickBooks integration is simply to fill out a particular Excel template that Mike's
//  accountant Ed has been using to get data into QuickBooks. It's a template provided by (yet another) service,
//  https://quickbooks.intuit.com/app/apps/appdetails/exceltransactions/en-global/, which apparently facilitates
//  importing of spreadsheets into QuickBooks. I find it hard to believe that there isn't a way for Ed to avoid
//  using a random 3rd-party service just for this purpose, but I haven't played around with QuickBooks yet.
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
    columnNames: [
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
      "Expense Account",
      "Expense Description",
      "Expense Line Amount",
      "Expense Billable Status",
      "Expense Markup Percent",
      "Expense Customer",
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
    ],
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
    columnNames: [
      "Invoice No",
      "Customer",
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
      "Product/Service Amount",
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
    ],
  },
}

type BillRow = { [k in BILLS_COLUMN]: string | number | Date }

type InvoiceRow = { [k in INVOICE_COLUMN]: string | number | Date }

export const toBillRows = (financials: FinancialsAndBuckets): BillRow[] => {
  // TODO: finish the implementation
  return []
}

export const toInvoiceRows = (financials: FinancialsAndBuckets): InvoiceRow[] => {
  // TODO: finish the implementation
  return []
}
