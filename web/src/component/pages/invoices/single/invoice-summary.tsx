import React from "react"
import Gv from "../../../grid/gv"
import {
  computeInvoiceAmountCents,
  computeInvoicePayoutCents,
  computeNamedFees,
} from "../../../../lib/invoice/invoice-computation"
import { centsToDollarString } from "../../../../lib/money/money"
import { pluralizeFee } from "../../../../entity/booking-valuation"
import InvoiceComposite from "../../../../entity/invoice-composite"
import { Table, TableBody, TableCell, TableRow } from "@material-ui/core"

import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"
import Gh from "../../../grid/gh"
import ContainedIconButton from "../../../contained-icon-button"
import { downloadPdf } from "../../../../lib/pdf/pdf"
import { useKooptian } from "../../../../lib/auth/auth-context"
import { PictureAsPdf } from "@material-ui/icons"

const useStyles = makeStyles((theme: Theme) => ({
  summaryTable: {
    maxWidth: theme.spacing() * 65,
  },
  summaryContainer: {
    border: "solid 1px rgba(0, 0, 0, 0.85)",
    padding: theme.spacing(),
  },
}))

const InvoiceSummary: React.FunctionComponent<{ entity: InvoiceComposite }> = ({
  entity: invoice,
}) => {
  const classes = useStyles()
  const kooptian = useKooptian()
  const clientGets = (n: number) => {
    if (n === 0) {
      return n
    }
    const char = invoice && invoice.valuation.formula.direction === "disbursement" ? "-" : ""
    return `${char}${centsToDollarString(n)}`
  }
  const kooptianGets = (n: number) => {
    if (n === 0) {
      return n
    }
    const char = invoice && invoice.valuation.formula.direction === "disbursement" ? "" : "-"
    return `${char}${centsToDollarString(n)}`
  }
  const invoiceAmountCents = computeInvoiceAmountCents(invoice)
  return (
    <Gv>
      {invoice && (
        <Gh>
          <span>
            <div className={classes.summaryContainer}>
              <Gv spacious>
                <span />
                <Table size={"small"} cellSpacing={0} className={classes.summaryTable}>
                  <TableBody>
                    <TableRow>
                      <TableCell>Check-Ins</TableCell>
                      <TableCell>{clientGets(computeInvoicePayoutCents(invoice))}</TableCell>
                    </TableRow>
                    {computeNamedFees(invoice)
                      .filter(({ fee }) => {
                        return !fee.advanced && !fee.omitFromIncomeExplanation
                      })
                      .map(({ fee, cents }) => {
                        return (
                          <TableRow key={fee.getId()}>
                            <TableCell>
                              {invoice.bookings.length > 1 ? pluralizeFee(fee) : fee.displayName}
                            </TableCell>
                            <TableCell>{kooptianGets(cents)}</TableCell>
                          </TableRow>
                        )
                      })}
                    {invoice.activities.map((a) => {
                      return (
                        <TableRow key={a.id}>
                          <TableCell>{a.name}</TableCell>
                          <TableCell>
                            {(a.costCents > 0 ? kooptianGets : clientGets)(a.costCents)}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                    <TableRow style={{}}>
                      <TableCell>Subtotal</TableCell>
                      <TableCell>{clientGets(invoiceAmountCents)}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
                <ContainedIconButton
                  style={invoiceAmountCents ? {} : { visibility: "hidden" }}
                  onClick={() => downloadPdf(kooptian, invoice)}
                  color={"secondary"}
                >
                  <PictureAsPdf />
                </ContainedIconButton>
              </Gv>
            </div>
          </span>
        </Gh>
      )}
    </Gv>
  )
}

export default InvoiceSummary
