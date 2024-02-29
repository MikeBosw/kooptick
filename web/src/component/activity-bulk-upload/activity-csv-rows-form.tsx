import React, { useCallback } from "react"
import {
  ActivitiesFromCsv,
  ActivityCsvHeadersLite,
  ActivityFromCsv,
  cleanRealtyLabel,
  PartialActivity,
} from "../../lib/activity/bulk-activity-upload"
import Gv from "../grid/gv"
import Gh from "../grid/gh"
import {
  Checkbox,
  FormHelperText,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material"
import { centsToDollarString } from "../../lib/money/money"
import InvoiceStubActivities from "../../entity/invoice-stub-activities"
import { RealtyLite } from "../../entity/realty"
import { AUTH0_BYPASS } from "../../lib/auth/auth-dev"

const Bad: React.FC = ({ children }) => <span style={{ color: "red" }}>{children}</span>

function toTableRow(
  activity: ActivityFromCsv | PartialActivity,
  invoice: InvoiceStubActivities | undefined,
  realtyReal: RealtyLite | undefined,
  headers: ActivityCsvHeadersLite,
  markAs: (status: "included" | "excluded", which: ActivityFromCsv) => void
) {
  const realty = activity.cells[headers.realtyHeader1.index]
  const fuzzyRealtyMatch =
    (realtyReal &&
      cleanRealtyLabel(realtyReal.name) !== cleanRealtyLabel(realty) &&
      cleanRealtyLabel(realtyReal.address.concise) !== cleanRealtyLabel(realty)) ||
    false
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
        {realtyReal ? (
          realtyReal.name
        ) : activity.realtyId ? (
          realty
        ) : (
          <Bad>{realty || "Property"}?</Bad>
        )}
        {fuzzyRealtyMatch ? <FormHelperText>{`${realty}`}</FormHelperText> : ""}
      </TableCell>
      <TableCell>
        <Checkbox
          checked={activity.status === "included"}
          onChange={(e) => {
            if (activity.status === undefined) {
              return
            }
            markAs(e.target.checked ? "included" : "excluded", activity)
          }}
          disabled={activity.status === undefined}
        />
      </TableCell>
    </TableRow>
  )
}

export const ActivityCsvRowsForm: React.FC<{
  invoices: ReadonlyMap<string, InvoiceStubActivities>
  realties: ReadonlyMap<string, RealtyLite>
  onChange: (draft: ActivitiesFromCsv) => void
  draft: ActivitiesFromCsv
}> = ({ invoices, realties, draft, onChange }) => {
  const itemsToBeAdded = Array.from(draft.activityByInvoice.values())
    .map((a) => a.filter((v) => !v.duplicate && v.status === "included"))
    .map((a) => a.length)
    .reduce((a, b) => a + b, 0)
  const itemsDuplicated = Array.from(draft.activityByInvoice.values())
    .map((a) => a.filter((v) => v.duplicate))
    .map((a) => a.length)
    .reduce((a, b) => a + b, 0)
  const markAs = useCallback(
    (status: "included" | "excluded", which: ActivityFromCsv) => {
      const copy = { ...draft }
      const activityByInvoice = copy.activityByInvoice
      const invoice = Array.from(activityByInvoice.keys()).find((i) => i.id === which.invoiceId)
      if (invoice === undefined) {
        if (AUTH0_BYPASS) {
          throw new Error("invoice not found")
        }
        return
      }
      const activities = activityByInvoice.get(invoice) || []
      const index = activities.findIndex((a) => a === which)
      if (index === -1) {
        if (AUTH0_BYPASS) {
          throw new Error("activity not found")
        }
        return
      }
      activities[index] = { ...which, status }
      onChange(copy)
    },
    [draft, onChange]
  )
  return (
    <Gv>
      <Gh>Items to be added: {itemsToBeAdded || "0"}</Gh>
      <Gh>Items missing information: {draft.activitiesIncomplete.size || "0"}</Gh>
      <Gh>Duplicate items to be ignored: {`${itemsDuplicated || "0"}`}</Gh>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Date</TableCell>
            <TableCell>Item</TableCell>
            <TableCell>Amount</TableCell>
            <TableCell>Invoice</TableCell>
            <TableCell>Property</TableCell>
            <TableCell></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {Array.from(draft.activityByInvoice.entries()).map(([invoice, activities]) =>
            activities.map((activity) =>
              toTableRow(activity, invoice, realties.get(activity.realtyId), draft.headers, markAs)
            )
          )}
          {Array.from(draft.activitiesIncomplete.entries()).map(([, activity]) => {
            const invoice: InvoiceStubActivities | undefined = activity.invoiceId
              ? invoices.get(activity.invoiceId)
              : undefined
            const realty: RealtyLite | undefined = activity.realtyId
              ? realties.get(activity.realtyId)
              : undefined
            return toTableRow(activity, invoice, realty, draft.headers, markAs)
          })}
        </TableBody>
      </Table>
    </Gv>
  )
}
