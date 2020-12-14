import React from "react"
import Gh from "../../../grid/gh"
import Gv from "../../../grid/gv"
import {
  computeInvoiceAmountCents,
  computeInvoicePayoutCents,
  computeNamedFees,
} from "../../../../lib/invoice/invoice-computation"
import { centsToDollarString } from "../../../../lib/money/money"
import { PAYOUT } from "../../../../lib/invoice/booking-computation"
import { be } from "../../../../lib/nulls"
import { pluralizeFee } from "../../../../entity/booking-valuation"
import InvoiceComposite from "../../../../entity/invoice-composite"
import { Table, TableBody, TableCell, TableHead, TableRow } from "@material-ui/core"

const InvoiceSummary: React.FunctionComponent<{ entity: InvoiceComposite }> = ({
  entity: invoice,
}) => {
  console.log("summary bookings:", invoice?.bookings)
  const clientGets = invoice && invoice.valuation.formula.direction === "chargeback" ? "-" : ""
  const kooptianGets = invoice && invoice.valuation.formula.direction === "chargeback" ? "" : "-"
  return (
    <Gv>
      {invoice && (
        <Table size={"small"} cellSpacing={0}>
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
      )}
    </Gv>
  )
}

export default InvoiceSummary
