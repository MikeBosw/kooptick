import Layout from "../../layout"
import Gv from "../../grid/gv"
import {
  Card,
  CardContent,
  Collapse,
  Table,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material"
import React, { useEffect, useRef, useState } from "react"
import Gh from "../../grid/gh"
import { useInvoiceLazy, useInvoices } from "../../../lib/data/invoice-ops"
import InvoiceStub from "../../../entity/invoice-stub"
import InvoiceComposite from "../../../entity/invoice-composite"
import ContainedTextButton from "../../contained-text-button"
import { toInvoicePdf } from "../../../lib/pdf/pdf"
import { centsToMoneyString } from "../../../lib/money/money"
import download from "../../../lib/download/download"
import moment from "moment"
import Arrays from "../../../lib/arrays"
import { computeInvoiceAmountCentsNoCache } from "../../../lib/invoice/invoice-computation"
import { KtLink } from "../../kt-link"
import { HasBookingFields } from "../../../entity/booking"
import BookingComposite from "../../../entity/booking-composite"
import Kooptian from "../../../entity/kooptian"
import { Alerter } from "../../../lib/alerts/alerts"
import { useAlerts } from "../../../lib/alerts/alerts-context"
import { USD } from "../../../lib/money/currency"
import { useDefaultInvoiceCurrency } from "../../../lib/data/i18n-ops"

Arrays.extend()

const LazyInvoiceCalculation: React.FunctionComponent<{
  invoice: InvoiceStub
  onReady?: (stub: InvoiceStub, fetch: () => void) => void
  onLoaded?: (invoice: InvoiceComposite) => void
}> = ({ invoice: stub, onLoaded, onReady }) => {
  const {
    fetch,
    result: { data: invoice },
  } = useInvoiceLazy(stub.id)
  useEffect(() => {
    if (invoice && onLoaded) {
      onLoaded(invoice)
    }
  }, [invoice])
  useEffect(() => {
    if (fetch && onReady) {
      onReady(stub, fetch)
    }
  }, [fetch])
  return <div>loading</div>
}

type Result = {
  pdf: { abs: number; net: number }
  ux: { abs: number; net: number }
  mutants: readonly HasBookingFields[]
}

function computeTotals(kooptian: Kooptian, invoice: InvoiceComposite, alerter: Alerter) {
  const pdf = toInvoicePdf(kooptian, invoice, alerter, USD)
  const pdfNet = Math.abs(
    pdf.items
      .map((item) => Math.round(item.quantity * item.unitCostCents))
      .reduce((a, b) => a + b, 0)
  )
  const pdfAbs = pdf.items
    .map((item) => Math.round(Math.abs(item.quantity * item.unitCostCents)))
    .reduce((a, b) => a + b, 0)
  const uxNet = Math.abs(computeInvoiceAmountCentsNoCache(invoice))
  const uxAbs =
    (invoice.bookings
      .map((b) =>
        b.valuation.namedFees
          .map((f) => b.valuation.computeFeeCents(f.getId(), b, b.context))
          .reduce((a, b) => (a || 0) + (b || 0), 0)
      )
      .reduce((a, b) => (a || 0) + (b || 0), 0) || 0) +
    invoice.activities.map((a) => Math.abs(a.costCents)).reduce((a, b) => a + b, 0)
  return {
    pdf: { abs: pdfAbs, net: pdfNet },
    ux: { abs: uxAbs, net: uxNet },
    mutants: invoice.bookings.filter((b) => !b.valuation.isDefault),
  }
}

function diff(totalsClean: {
  pdf: { abs: number; net: number }
  ux: { abs: number; net: number }
  mutants: readonly HasBookingFields[]
}) {
  return Math.round(totalsClean.ux.net - totalsClean.pdf.net)
}

const MAX_ACCEPTABLE_CENTS_DIFF_PDF_VS_IN_APP = 1

const InvoicesPageDebug: React.FunctionComponent = () => {
  const { data: invoicesMaybe, error, loading } = useInvoices()
  const [results, setResults] = useState<Map<string, Result>>(new Map())
  const [badBookings, setBadBookings] = useState<BookingComposite[]>([])
  const [badBookingsInvoiceId, setBadBookingsInvoiceId] = useState<string>()
  const [diffCount, setDiffCount] = useState(0)
  const [aborted, setAborted] = useState(false)
  const { alerter } = useAlerts()
  const { data: currency } = useDefaultInvoiceCurrency()

  const invoices =
    invoicesMaybe?.invoices
      .sortStable((a, b) => {
        const invoiceNumberA = a.name.match(/[0-9]+/)
        const invoiceNumberB = b.name.match(/[0-9]+/)
        if (invoiceNumberA && invoiceNumberB && invoiceNumberA[0] && invoiceNumberB[0]) {
          return parseInt(invoiceNumberB[0]) - parseInt(invoiceNumberA[0])
        }
        return `${b.date || 0}-${b.revision || 0}-${b.name}`.localeCompare(
          `${a.date || 0}-${a.revision || 0}-${a.name}`
        )
      })
      .slice(0, 250) || []
  const invoicesFull = useRef(new Map<string, InvoiceComposite>())
  const kooptian = invoicesMaybe?.kooptian
  const onLoaded = (invoice: InvoiceComposite) => {
    invoicesFull.current.set(invoice.id, invoice)
    if (results.has(invoice.id)) {
      return
    }
    if (!kooptian) {
      return
    }
    const result = computeTotals(kooptian, invoice, alerter)
    if (Math.abs(diff(result)) > MAX_ACCEPTABLE_CENTS_DIFF_PDF_VS_IN_APP) {
      setDiffCount(diffCount + 1)
    }
    setResults(new Map(results.set(invoice.id, result)))
  }
  const createCsv = () => {
    const lines: (string | undefined)[] = invoices.map((invoice) => {
      const result = results.get(invoice.id)
      if (!result) {
        return undefined
      }
      return [
        invoice.id,
        invoice.name,
        Math.round(result.pdf.net),
        Math.round(result.pdf.abs),
        Math.round(result.ux.net),
        Math.round(result.ux.abs),
      ].join("\t")
    })
    const header = ["id", "name", "PDF income", "PDF absolute", "UX income", "UX absolute"].join(
      "\t"
    )
    return header + "\n" + lines.filter((l) => !!l).join("\n")
  }
  const findBadBookings = (stub: InvoiceStub) => {
    const invoice = invoicesFull.current.get(stub.id)
    if (!invoice) {
      throw new Error("invoice not loaded yet, and yet, it must have been; this is a bug")
    }
    if (!kooptian) {
      throw new Error("Kooptian not loaded yet, and yet, it must have been; this is a bug")
    }
    const invoiceEmpty = { ...invoice, bookings: [], activities: [] }
    const badBookings = new Set<BookingComposite>()
    const totalsNormal = computeTotals(kooptian, invoice, alerter)
    console.log("totals:", { totalsNormal })
    const totalsClean = computeTotals(kooptian, invoiceEmpty, alerter)
    if (Math.abs(diff(totalsClean)) > MAX_ACCEPTABLE_CENTS_DIFF_PDF_VS_IN_APP) {
      throw new Error("invoice without bookings should have no diff, problem is with activities")
    }
    invoice.bookings
      .sortStable((a, b) => a.startTs - b.startTs)
      .forEach((b) => {
        const invoiceWithBooking = { ...invoice, bookings: [b] }
        const totalsWithBooking = computeTotals(kooptian, invoiceWithBooking, alerter)
        if (Math.abs(diff(totalsWithBooking)) > MAX_ACCEPTABLE_CENTS_DIFF_PDF_VS_IN_APP) {
          console.log(`DIFF: ${moment(b.startTs).toDate().toLocaleDateString()}`, {
            totals: totalsWithBooking,
            booking: b,
          })
          badBookings.add(b)
        }
      })
    setBadBookings(Array.from(badBookings).sortStable((a, b) => a.startTs - b.startTs))
    setBadBookingsInvoiceId(invoice.id)
    console.log("pdf:", { pdf: toInvoicePdf(kooptian, invoice, alerter, USD) })
  }
  if (!currency) {
    return <span>Loading...</span>
  }
  return (
    <Layout restricted={true}>
      <Gv>
        <Card>
          <CardContent>
            <Gv>
              <Gh>
                <ContainedTextButton
                  color={aborted ? "primary" : "secondary"}
                  onClick={() => setAborted(!aborted)}
                >
                  {aborted ? "Start" : "Pause"}
                </ContainedTextButton>
                <ContainedTextButton
                  disabled={!invoicesMaybe || results.size < Math.min(250, invoices.length)}
                  onClick={() => {
                    download(new Blob([createCsv()]), `invoices-debug-${moment().unix()}.tsv`)
                  }}
                >
                  Download
                </ContainedTextButton>
              </Gh>
              <Gh>Loading stubs: {loading ? "yes" : "complete"}</Gh>
              <Gh>Error: {error || "none"}</Gh>
              <Gh>Diffs: {diffCount || "0"}</Gh>
              <Gh>Invoice stubs: {`${invoices.length || "none"} found`}</Gh>
              <Table>
                <TableHead>
                  <TableCell>Name</TableCell>
                  <TableCell>PDF income</TableCell>
                  <TableCell>PDF absolute</TableCell>
                  <TableCell>UX income</TableCell>
                  <TableCell>UX absolute</TableCell>
                  <TableCell>Income diff (PDF - UX)</TableCell>
                  <TableCell>Non-standard bookings</TableCell>
                </TableHead>
                {(invoices.slice(0, Math.min(results.size + 10, 250)) || []).map((i) => {
                  const result = results.get(i.id)
                  const delta = result ? Math.abs(diff(result)) : 0
                  return (
                    <TableRow
                      key={i.id}
                      style={{
                        backgroundColor:
                          (result &&
                            (delta > MAX_ACCEPTABLE_CENTS_DIFF_PDF_VS_IN_APP
                              ? "#FF6363"
                              : "#63FF63")) ||
                          "",
                      }}
                    >
                      <TableCell>
                        <KtLink href={`/invoices/${i.id}`}>{`${i.name}`}</KtLink>
                      </TableCell>
                      <TableCell>
                        {result ? (
                          centsToMoneyString(currency, result.pdf.net)
                        ) : aborted ? (
                          "aborted"
                        ) : (
                          <LazyInvoiceCalculation invoice={i} onLoaded={onLoaded} />
                        )}
                      </TableCell>
                      <TableCell>
                        {result
                          ? centsToMoneyString(currency, result.pdf.abs)
                          : aborted
                            ? "aborted"
                            : "loading"}
                      </TableCell>
                      <TableCell>
                        {result
                          ? centsToMoneyString(currency, result.ux.net)
                          : aborted
                            ? "aborted"
                            : "loading"}
                      </TableCell>
                      <TableCell>
                        {result
                          ? centsToMoneyString(currency, result.ux.abs)
                          : aborted
                            ? "aborted"
                            : "loading"}
                      </TableCell>
                      <TableCell>
                        {result
                          ? centsToMoneyString(currency, delta)
                          : aborted
                            ? "aborted"
                            : "loading"}
                      </TableCell>
                      <TableCell>
                        <Gv>
                          {result?.mutants.length}
                          <Gh>
                            {(delta > MAX_ACCEPTABLE_CENTS_DIFF_PDF_VS_IN_APP && (
                              <ContainedTextButton onClick={() => findBadBookings(i)}>
                                Analyze
                              </ContainedTextButton>
                            )) ||
                              undefined}
                          </Gh>
                          <Collapse in={badBookingsInvoiceId === i.id}>
                            <Gv>
                              {badBookings
                                .sortStable((a, b) => a.startTs - b.startTs)
                                .map((m) => (
                                  <Gh left key={m.id}>
                                    <Typography variant={"caption"}>
                                      {moment(m.startTs).toDate().toLocaleDateString()}
                                    </Typography>
                                    <Typography variant={"caption"}>{m.id}</Typography>
                                  </Gh>
                                ))}
                            </Gv>
                          </Collapse>
                        </Gv>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </Table>
            </Gv>
          </CardContent>
        </Card>
      </Gv>
    </Layout>
  )
}

export default InvoicesPageDebug
