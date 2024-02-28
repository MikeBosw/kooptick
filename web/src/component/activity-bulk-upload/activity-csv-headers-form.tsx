import React, { useCallback } from "react"
import {
  ActivityCsvHeaders,
  ActivityCsvHeadersDraft,
  CsvHeader,
} from "../../lib/activity/bulk-activity-upload"
import { Autocomplete, TextField, Typography } from "@mui/material"
import Gv from "../grid/gv"
import Gh from "../grid/gh"

type CsvHeaderKind = keyof Pick<
  ActivityCsvHeaders,
  "amountHeader" | "noteHeader" | "realtyHeader1" | "realtyHeader2" | "dateHeader"
>

export const ActivityCsvHeadersForm: React.FC<{
  draft: ActivityCsvHeadersDraft
  onChange: (draft: ActivityCsvHeadersDraft) => void
}> = ({ draft, onChange }) => {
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
