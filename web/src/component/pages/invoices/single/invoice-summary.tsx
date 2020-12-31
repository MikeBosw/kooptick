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

const useStyles = makeStyles((theme: Theme) => ({
  summaryTable: {
    maxWidth: theme.spacing() * 65,
  },
  summaryContainer: {
    border: "solid 1px rgba(0, 0, 0, 0.85)",
  },
}))

const InvoiceSummary: React.FunctionComponent<{ entity: InvoiceComposite }> = ({
  entity: invoice,
}) => {
  const classes = useStyles()
  const clientGets = invoice && invoice.valuation.formula.direction === "chargeback" ? "-" : ""
  const kooptianGets = invoice && invoice.valuation.formula.direction === "chargeback" ? "" : "-"
  return (
    <Gv>
      {invoice && (
        <Gh>
          <div className={classes.summaryContainer}>
            <Table size={"small"} cellSpacing={0} className={classes.summaryTable}>
              <TableBody>
                <TableRow>
                  <TableCell>Check-Ins</TableCell>
                  <TableCell>
                    {clientGets}
                    {centsToDollarString(computeInvoicePayoutCents(invoice))}
                  </TableCell>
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
                        <TableCell>
                          {kooptianGets}
                          {centsToDollarString(cents)}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                <TableRow>
                  <TableCell>Subtotal</TableCell>
                  <TableCell>{centsToDollarString(computeInvoiceAmountCents(invoice))}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </Gh>
      )}
    </Gv>
  )
}

export default InvoiceSummary
