import React, { useCallback } from "react"
import {
  ActivityCsvHeaders,
  ActivityCsvHeadersDraft,
  CsvHeader,
  MANDATORY_ACTIVITY_HEADERS,
} from "../../lib/activity/bulk-activity-upload"
import {
  Autocomplete,
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material"
import Gv from "../grid/gv"
import Gh from "../grid/gh"
import moment from "moment/moment"

type CsvHeaderKind = keyof Pick<
  ActivityCsvHeaders,
  "amountHeader" | "noteHeader" | "realtyHeader1" | "realtyHeader2" | "dateHeader"
>

const Judge: React.FC<{ status: "ok" | "warning" }> = ({ status, children }) => {
  return (
    <span style={{ color: status === "ok" ? "green" : "red" }}>
      {status === "warning" ? "⚠️ " : "✅ "}
      {children}
    </span>
  )
}

const CsvHeaderHint: React.FC<{
  missing: ReadonlyMap<typeof MANDATORY_ACTIVITY_HEADERS[0], number>
  draft: ActivityCsvHeadersDraft
  header: typeof MANDATORY_ACTIVITY_HEADERS[0]
}> = ({ missing, draft, header }) => {
  const numMissing = missing.get(header)
  return numMissing ? (
    <Judge status="warning">
      Missing: {numMissing}/{draft.rows.length}
    </Judge>
  ) : (
    <Judge status={"ok"}>
      Specified: {draft.rows.length}/{draft.rows.length}
    </Judge>
  )
}

export const ActivityCsvHeadersForm: React.FC<{
  draft: ActivityCsvHeadersDraft
  missing: ReadonlyMap<typeof MANDATORY_ACTIVITY_HEADERS[0], number>
  onChange: (draft: ActivityCsvHeadersDraft) => void
}> = ({ draft, onChange, missing }) => {
  // allow the Kooptian to select which headers to use for each pertinent field
  const setHeader = useCallback(
    (header: CsvHeader | null, headerKind: CsvHeaderKind) => {
      const copy = { ...draft }
      copy[headerKind] = header || undefined
      onChange(copy)
    },
    [draft, onChange]
  )
  return (
    <Gv>
      <ActivityCsvHeaderField draft={draft} kind={"dateHeader"} setHeader={setHeader}>
        Date
      </ActivityCsvHeaderField>
      <ActivityCsvHeaderField draft={draft} kind={"amountHeader"} setHeader={setHeader}>
        Amount in dollars
      </ActivityCsvHeaderField>
      <ActivityCsvHeaderField draft={draft} kind={"noteHeader"} setHeader={setHeader}>
        Client-facing description
      </ActivityCsvHeaderField>
      <ActivityCsvHeaderField draft={draft} kind={"realtyHeader1"} setHeader={setHeader}>
        Property name or address
      </ActivityCsvHeaderField>
      <span />
      <hr />
      <Table size={"small"} style={{ width: "600px" }}>
        <TableHead>
          <TableRow>
            <TableCell>Date</TableCell>
            <TableCell>Amount</TableCell>
            <TableCell>Note</TableCell>
            <TableCell>Property</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {draft.rows.slice(0, 5).map((row, index) => (
            <TableRow key={index}>
              <TableCell>
                {(draft.dateHeader &&
                  moment(row[draft.dateHeader.index]).isValid() &&
                  moment(row[draft.dateHeader.index]).toDate().toLocaleDateString()) ||
                  ""}
              </TableCell>
              <TableCell>{(draft.amountHeader && row[draft.amountHeader.index]) || ""}</TableCell>
              <TableCell style={{ minWidth: "150px", maxWidth: "150px", overflow: "hidden" }}>
                {draft.noteHeader ? row[draft.noteHeader.index] : ""}
              </TableCell>
              <TableCell>{draft.realtyHeader1 ? row[draft.realtyHeader1.index] : ""}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>
              Implicit: {missing.get("dateHeader") || "0"}/{draft.rows.length}
            </TableCell>
            <TableCell>
              <CsvHeaderHint missing={missing} header={"amountHeader"} draft={draft} />
            </TableCell>
            <TableCell>
              <CsvHeaderHint missing={missing} header={"noteHeader"} draft={draft} />
            </TableCell>
            <TableCell>
              <CsvHeaderHint missing={missing} header={"realtyHeader1"} draft={draft} />
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </Gv>
  )
}

const ActivityCsvHeaderField: React.FC<{
  draft: ActivityCsvHeadersDraft
  kind: CsvHeaderKind
  setHeader: (header: CsvHeader | null, kind: CsvHeaderKind) => void
  children: string
}> = ({ draft, kind, setHeader, children }) => {
  const value = draft[kind]
  const empty = { name: "", index: -1 }
  return (
    <Gh spread>
      <Typography>{children}:</Typography>
      <Autocomplete
        style={{ width: "200px" }}
        isOptionEqualToValue={(a, b) => a?.index === b?.index}
        renderInput={(props) => {
          return (
            <TextField
              {...props}
              InputLabelProps={{ shrink: true }}
              variant={"outlined"}
              size={"small"}
              error={!props.inputProps.value}
            />
          )
        }}
        options={draft.headers.map((name, index) => ({ name, index })).concat(empty)}
        filterOptions={(options) => options.filter((o) => o.index !== empty.index)}
        value={value || empty}
        getOptionLabel={({ name }) => name}
        onChange={(_, value) => {
          setHeader(value?.index === empty.index ? null : value, kind)
        }}
      />
    </Gh>
  )
}
