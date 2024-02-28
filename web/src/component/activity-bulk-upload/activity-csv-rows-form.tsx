import React from "react"
import {
  ActivitiesFromCsv,
  ActivityCsvHeadersLite,
  ActivityFromCsv,
  PartialActivity,
} from "../../lib/activity/bulk-activity-upload"
import Gv from "../grid/gv"
import Gh from "../grid/gh"
import { Table, TableBody, TableCell, TableHead, TableRow } from "@mui/material"
import InvoiceStub from "../../entity/invoice-stub"
import { centsToDollarString } from "../../lib/money/money"

const Bad: React.FC = ({ children }) => <span style={{ color: "red" }}>{children}</span>

function toTableRow(
  activity: ActivityFromCsv | PartialActivity,
  invoice: InvoiceStub | undefined,
  headers: ActivityCsvHeadersLite
) {
  let badRealty: string | undefined = undefined
  if (activity.realtyId === undefined) {
    badRealty = (activity as PartialActivity).cells[headers.realtyHeader1.index]
  }
  return (
    <TableRow key={activity.row}>
      <TableCell>{activity.note || <Bad>No description</Bad>}</TableCell>
      <TableCell>{centsToDollarString(activity.amount || 0)}</TableCell>
      <TableCell>
        {invoice ? (
          `${invoice.name} (${invoice.client.lastName})`
        ) : activity.realtyId ? (
          <Bad>No Invoice</Bad>
        ) : (
          ""
        )}
      </TableCell>
      <TableCell
        onClick={() => {
          console.log(activity)
        }}
      >
        {activity.realtyId || <Bad>Unknown: {badRealty}</Bad>}
      </TableCell>
    </TableRow>
  )
}

export const ActivityCsvRowsForm: React.FC<{
  invoices: ReadonlyMap<string, InvoiceStub>
  onChange: (draft: ActivitiesFromCsv) => void
  draft: ActivitiesFromCsv
}> = ({ invoices, onChange, draft }) => {
  const itemsToBeAdded = Array.from(draft.activityByInvoice.values())
    .map((a) => a.length)
    .reduce((a, b) => a + b, 0)
  return (
    <Gv>
      <Gh spread>Items to be added: {itemsToBeAdded}</Gh>
      <Gh spread>Items missing information: {draft.activitiesIncomplete.size}</Gh>
      <Gh spread>Duplicate items to be ignored: {`${draft.duplicates.length}`}</Gh>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Item</TableCell>
            <TableCell>Amount</TableCell>
            <TableCell>Invoice</TableCell>
            <TableCell>Property</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {Array.from(draft.activityByInvoice.entries()).map(([invoice, activities]) =>
            activities.map((activity) => toTableRow(activity, invoice, draft.headers))
          )}
          {Array.from(draft.activitiesIncomplete.entries()).map(([row, activity]) => {
            const invoice: InvoiceStub | undefined = activity.invoiceId
              ? invoices.get(activity.invoiceId)
              : undefined
            return toTableRow(activity, invoice, draft.headers)
          })}
        </TableBody>
      </Table>
    </Gv>
  )
}
