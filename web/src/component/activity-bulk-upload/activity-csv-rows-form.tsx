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
import { centsToDollarString } from "../../lib/money/money"
import InvoiceStubActivities from "../../entity/invoice-stub-activities"

const Bad: React.FC = ({ children }) => <span style={{ color: "red" }}>{children}</span>

function toTableRow(
  activity: ActivityFromCsv | PartialActivity,
  invoice: InvoiceStubActivities | undefined,
  headers: ActivityCsvHeadersLite
) {
  const realty = activity.cells[headers.realtyHeader1.index]
  return (
    <TableRow key={activity.row}>
      <TableCell>{activity.when?.toDate().toLocaleDateString() || <Bad>Date?</Bad>}</TableCell>
      <TableCell>
        {activity.duplicate ? <span style={{ color: "darkorange" }}>(duplicate) </span> : ""}
        {activity.note || <Bad>Unspecified</Bad>}
      </TableCell>
      <TableCell>{centsToDollarString(activity.amount || 0)}</TableCell>
      <TableCell>
        {invoice ? (
          `${invoice.name}`
        ) : activity.realtyId ? (
          // TODO: question mark button for explanation (need to have created a non-archived invoice for this client)
          <Bad>Invoice?</Bad>
        ) : (
          ""
        )}
      </TableCell>
      <TableCell
        onClick={() => {
          console.log(activity)
        }}
      >
        {activity.realtyId ? realty : <Bad>{realty || "Property"}?</Bad>}
      </TableCell>
    </TableRow>
  )
}

export const ActivityCsvRowsForm: React.FC<{
  invoices: ReadonlyMap<string, InvoiceStubActivities>
  onChange: (draft: ActivitiesFromCsv) => void
  draft: ActivitiesFromCsv
}> = ({ invoices, onChange, draft }) => {
  const itemsToBeAdded = Array.from(draft.activityByInvoice.values())
    .map((a) => a.filter((v) => !v.duplicate))
    .map((a) => a.length)
    .reduce((a, b) => a + b, 0)
  const itemsDuplicated = Array.from(draft.activityByInvoice.values())
    .map((a) => a.filter((v) => v.duplicate))
    .map((a) => a.length)
    .reduce((a, b) => a + b, 0)
  return (
    <Gv>
      <Gh spread>Items to be added: {itemsToBeAdded || "0"}</Gh>
      <Gh spread>Items missing information: {draft.activitiesIncomplete.size || "0"}</Gh>
      <Gh spread>Duplicate items to be ignored: {`${itemsDuplicated || "0"}`}</Gh>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Date</TableCell>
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
          {Array.from(draft.activitiesIncomplete.entries()).map(([, activity]) => {
            const invoice: InvoiceStubActivities | undefined = activity.invoiceId
              ? invoices.get(activity.invoiceId)
              : undefined
            return toTableRow(activity, invoice, draft.headers)
          })}
        </TableBody>
      </Table>
    </Gv>
  )
}
