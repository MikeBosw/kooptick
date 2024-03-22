import React, { useCallback, useMemo } from "react"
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
  Typography,
} from "@mui/material"
import { centsToMoneyString } from "../../lib/money/money"
import InvoiceStubActivities from "../../entity/invoice-stub-activities"
import { RealtyLite } from "../../entity/realty"
import { Currency } from "../../lib/money/currency"

const Bad: React.FC = ({ children }) => <span style={{ color: "red" }}>{children}</span>

const ActivityRow: React.FC<{
  activity: ActivityFromCsv | PartialActivity
  invoice: InvoiceStubActivities | undefined
  realty: RealtyLite | undefined
  headers: ActivityCsvHeadersLite
  markAs: (status: "included" | "excluded", which: ActivityFromCsv) => void
  currency: Currency
}> = ({ currency, activity, invoice, realty, headers, markAs }) => {
  const realtyLabel = activity.cells[headers.realtyHeader1.index]
  const fuzzyRealtyMatch =
    (realty &&
      cleanRealtyLabel(realty.name) !== cleanRealtyLabel(realtyLabel) &&
      cleanRealtyLabel(realty.address.concise) !== cleanRealtyLabel(realtyLabel)) ||
    false
  const isIneligible = activity.duplicate === undefined || activity.duplicate
  const [checked, setChecked] = React.useState(!isIneligible)
  return (
    <TableRow key={activity.row}>
      <TableCell>{activity.when?.toDate().toLocaleDateString() || <Bad>Date?</Bad>}</TableCell>
      <TableCell>
        {activity.duplicate ? <span style={{ color: "darkorange" }}>(duplicate) </span> : ""}
        {activity.note || <Bad>Unspecified</Bad>}
      </TableCell>
      <TableCell>{centsToMoneyString(currency, activity.amount || 0)}</TableCell>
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
        {realty ? (
          realty.name
        ) : activity.realtyId ? (
          realtyLabel
        ) : (
          <Bad>{realtyLabel || "Property"}?</Bad>
        )}
        {fuzzyRealtyMatch ? <FormHelperText>{`${realtyLabel}`}</FormHelperText> : ""}
      </TableCell>
      <TableCell>
        <Checkbox
          checked={checked}
          onChange={(e) => {
            if (activity.duplicate === undefined) {
              return
            }
            markAs(e.target.checked ? "included" : "excluded", activity)
            setChecked(e.target.checked)
          }}
          disabled={isIneligible}
        />
      </TableCell>
    </TableRow>
  )
}

export const ActivityCsvRowsForm: React.FC<{
  invoices: ReadonlyMap<string, InvoiceStubActivities>
  realties: ReadonlyMap<string, RealtyLite>
  onChange: (draft: ActivitiesFromCsv) => void
  onStatusChange: (status: "included" | "excluded", which: ActivityFromCsv) => void
  draft: ActivitiesFromCsv
  currency: Currency
}> = ({ invoices, realties, draft, onStatusChange, currency }) => {
  const itemsToBeAdded = Array.from(draft.activityByInvoice.values())
    .map((a) => a.filter((v) => !v.duplicate))
    .map((a) => a.length)
    .reduce((a, b) => a + b, 0)
  const itemsDuplicated = Array.from(draft.activityByInvoice.values())
    .map((a) => a.filter((v) => v.duplicate))
    .map((a) => a.length)
    .reduce((a, b) => a + b, 0)
  const [excluded, setExcluded] = React.useState(0)
  const markAs = useCallback(
    (status: "included" | "excluded", which: ActivityFromCsv) => {
      onStatusChange(status, which)
      if (status === "excluded") {
        setExcluded(excluded + 1)
      } else {
        setExcluded(excluded - 1)
      }
    },
    [draft, onStatusChange, excluded, setExcluded]
  )
  const fullActivities = useMemo(
    () =>
      Array.from(draft.activityByInvoice.entries())
        .map(([invoice, activities]) =>
          activities.map((activity) => {
            const realty = realties.get(activity.realtyId)
            return { invoice, realty, activity }
          })
        )
        .reduce((a, b) => a.concat(b), [])
        .sortStable((a, b) => a.activity.row - b.activity.row)
        .sortStable((a, b) => (a.activity.duplicate ? 1 : 0) - (b.activity.duplicate ? 1 : 0)),
    [draft.activityByInvoice, realties]
  )
  const partials = useMemo(
    () =>
      Array.from(draft.activitiesIncomplete.entries()).map(([, activity]) => {
        const invoice: InvoiceStubActivities | undefined = activity.invoiceId
          ? invoices.get(activity.invoiceId)
          : undefined
        const realty: RealtyLite | undefined = activity.realtyId
          ? realties.get(activity.realtyId)
          : undefined
        return { activity, invoice, realty }
      }),
    [draft.activitiesIncomplete, invoices, realties]
  )
  const partialsAndFull = useMemo(
    () => [...fullActivities, ...partials],
    [fullActivities, partials]
  )

  const inclusionCount = itemsToBeAdded - excluded
  return (
    <Gv>
      <Gh>
        {inclusionCount ? (
          <Typography variant={"h6"}>Items to add: {inclusionCount}</Typography>
        ) : (
          <Typography variant={"h6"}>Nothing to add.</Typography>
        )}
      </Gh>
      <Gh>Items missing info: {draft.activitiesIncomplete.size || "0"}</Gh>
      <Gh>Duplicate items ignored: {`${itemsDuplicated || "0"}`}</Gh>
      {partialsAndFull.length < 1000 && (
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
            {partialsAndFull.map(({ activity, invoice, realty }) => (
              <ActivityRow
                key={activity.row}
                activity={activity}
                invoice={invoice}
                realty={realty}
                headers={draft.headers}
                markAs={markAs}
                currency={currency}
              />
            ))}
          </TableBody>
        </Table>
      )}
    </Gv>
  )
}
