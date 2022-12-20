import Layout from "../../layout"
import Gv from "../../grid/gv"
import { Card, CardContent, Table, TableCell, TableHead, TableRow } from "@material-ui/core"
import React, { useEffect, useState } from "react"
import Gh from "../../grid/gh"
import { useInvoiceLazy, useInvoices } from "../../../lib/data/invoice-ops"
import InvoiceStub from "../../../entity/invoice-stub"
import InvoiceComposite from "../../../entity/invoice-composite"
import ContainedTextButton from "../../contained-text-button"
import { toInvoicePdf } from "../../../lib/pdf/pdf"
import { centsToDollarString } from "../../../lib/money/money"
import download from "../../../lib/download/download"
import moment from "moment"
import Arrays from "../../../lib/arrays"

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

const InvoicesPageDebug: React.FunctionComponent = () => {
  const { data: invoicesMaybe, error, loading } = useInvoices()
  const [results, setResults] = useState<Map<string, { abs: number; net: number }>>(new Map())
  const [aborted, setAborted] = useState(false)
  const invoices =
    invoicesMaybe?.invoices.sortStable((a, b) =>
      `${b.date || 0}-${b.revision || 0}-${b.name}`.localeCompare(
        `${a.date || 0}-${a.revision || 0}-${a.name}`
      )
    ) || []
  const kooptian = invoicesMaybe?.kooptian
  const onLoaded = (invoice: InvoiceComposite) => {
    if (results.has(invoice.id)) {
      return
    }
    if (!kooptian) {
      return
    }
    const pdf = toInvoicePdf(kooptian, invoice)
    const net = pdf.items
      .map((item) => item.quantity * item.unitCostCents)
      .reduce((a, b) => a + b, 0)
    const abs = pdf.items
      .map((item) => Math.abs(item.quantity * item.unitCostCents))
      .reduce((a, b) => a + b, 0)
    setResults(new Map(results.set(invoice.id, { abs, net })))
  }
  const createCsv = () => {
    const lines: (string | undefined)[] = invoices.map((invoice) => {
      const result = results.get(invoice.id)
      if (!result) {
        return undefined
      }
      return [invoice.id, invoice.name, Math.round(result.net), Math.round(result.abs)].join("\t")
    })
    const header = ["id", "name", "payout", "absolute"].join("\t")
    return header + "\n" + lines.filter((l) => !!l).join("\n")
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
              <Gh>Invoice stubs: {`${invoices.length || "none"} found`}</Gh>
              <Table>
                <TableHead>
                  <TableCell>Name</TableCell>
                  <TableCell>Payout</TableCell>
                  <TableCell>Absolute</TableCell>
                </TableHead>
                {(invoices.slice(0, Math.min(results.size + 10, 250)) || []).map((i) => {
                  const result = results.get(i.id)
                  return (
                    <TableRow key={i.id}>
                      <TableCell>{`${i.name}`}</TableCell>
                      <TableCell>
                        {result ? (
                          centsToDollarString(result.net)
                        ) : aborted ? (
                          "aborted"
                        ) : (
                          <LazyInvoiceCalculation invoice={i} onLoaded={onLoaded} />
                        )}
                      </TableCell>
                      <TableCell>
                        {result ? centsToDollarString(result.abs) : aborted ? "aborted" : "loading"}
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
