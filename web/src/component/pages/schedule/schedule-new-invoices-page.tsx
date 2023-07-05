import React, { useEffect, useState } from "react"
import Layout from "../../layout"
import { Env } from "../../../lib/env/env"
import { AUTH0_BYPASS } from "../../../lib/auth/auth-dev"
import {
  Card,
  CardContent,
  CardHeader,
  Collapse,
  FormControl,
  MenuItem,
  Select,
  Switch,
  Typography,
} from "@mui/material"
import Gv from "../../grid/gv"
import {
  BookingRealtyClientSchedule,
  useChunkableBookingStream,
} from "../../../lib/data/booking-chunk-ops"
import EntityView from "../../entity-view/entity-view"
import { Entity, EntityMeta, entityMetaFactory } from "../../../entity/entity"
import moment from "moment"
import { Timestamp } from "../../../lib/typing/timestamp"
import { RepeatUnitEnum } from "../../../generated/graphql"
import Gh from "../../grid/gh"
import { makeStyles } from "@mui/styles"
import TextFieldLikeLabel from "../../text-field-like-label"
import Arrays from "../../../lib/arrays"
import ContainedTextButton from "../../contained-text-button"
import { useRouter } from "next/router"
import Slide from "@mui/material/Slide"
import { Routes } from "../../../lib/route/route"
import { pl } from "../../../lib/text/text"

Arrays.extend()

const useStyles = makeStyles((theme) => ({
  dropdownForRepeatUnit: {
    fontSize: theme.typography.body2.fontSize,
    width: "60px",
    textAlign: "left",
    paddingLeft: "8px",
    paddingTop: "4px",
    paddingBottom: "4px",
    padding: 0,
  },
  labelForRepeatEvery: {
    fontSize: theme.typography.body2.fontSize,
    padding: "4px",
    paddingLeft: "4px",
    paddingRight: "0px",
    width: "75%",
    textAlign: "center",
  },
  disabledText: {
    paddingLeft: "8px",
    paddingTop: "8px",
    color: theme.palette.text.disabled,
  },
  helperText: {
    color: theme.palette.grey.A700,
  },
  tableBody: {},
  tableCell: {
    fontSize: theme.typography.body2.fontSize,
  },
}))

type InvoiceFrequency = {
  every: number
  unit: RepeatUnitEnum
  whenFirstOccurrence: Timestamp
}

interface SchedulingRow extends Entity<SchedulingRow> {
  readonly kind: "guest"
  readonly id: string
  readonly email: string
  readonly name: string
  readonly startTs: Timestamp
  readonly endTs: Timestamp
  readonly realty: string
  readonly frequency: InvoiceFrequency
  readonly status: "enabled" | "disabled"
}

const SchedulingRowMeta = entityMetaFactory<SchedulingRow>(() => ({
  sort: ["email"],
  kind: "scheduling-row",
  words: {
    singular: "guest",
    plural: "guests",
  },
  fields: {
    id: { name: "Booking Id" },
    email: { name: "Guest" },
    name: { name: "Name" },
    startTs: { name: "Check-In", contentType: "timestamp" },
    endTs: { name: "Check-Out", contentType: "timestamp" },
    realty: { name: "Property" },
    frequency: { name: "", contentType: "complex", modifiable: true },
    status: { name: "Enabled", modifiable: true },
  },
}))

const toSchedulingRow = (
  b: BookingRealtyClientSchedule,
  meta: EntityMeta<SchedulingRow>
): SchedulingRow => ({
  kind: "guest",
  email: b.booking.guestEmail || "",
  name: b.booking.guest || "",
  meta,
  id: b.booking.id,
  startTs: b.booking.startTs,
  endTs: b.booking.endTs,
  realty: b.realty.name,
  frequency: {
    every: b.schedule?.repeat_every || 1,
    unit: (b.schedule?.repeat_unit || "month") as RepeatUnitEnum,
    whenFirstOccurrence: b.schedule?.when_first_occurrence || moment(b.booking.startTs),
  },
  status: "disabled",
})

type RepeatUnitPlural = `${RepeatUnitEnum}${"s"}`
type RepeatUnitEnglish = RepeatUnitEnum | RepeatUnitPlural

const unitToEnglish = (unit: RepeatUnitEnum, n: number): RepeatUnitEnglish => {
  if (n === 1) {
    return unit
  } else {
    return `${unit}s`
  }
}

const REPEAT_UNITS: readonly RepeatUnitEnum[] = [RepeatUnitEnum.Month, RepeatUnitEnum.Week]

function sortAndJoin(idsOlol: string[]) {
  return idsOlol.sortStable((a, b) => a.localeCompare(b)).join("|")
}

const FrequencyDropDown: React.FunctionComponent<{
  frequency: InvoiceFrequency
  updateRow: (update: SchedulingRow) => void
  row: SchedulingRow
}> = ({ frequency, updateRow, row }) => {
  const classes = useStyles()
  const [everyText, setEveryText] = useState(`${frequency.every}`)
  const onChange = (every: string) => {
    if (every === "") {
      setEveryText("")
      return
    }
    if (!every.match(/^\d+$/) || every.length > 2 || every.startsWith("0")) {
      return
    }
    const n = parseInt(every)
    if (isNaN(n) || n <= 0) {
      return
    }
    setEveryText(every)
    updateRow({ ...row, frequency: { ...frequency, every: n } })
  }
  return (
    <Gv>
      <Gh>
        <Switch
          checked={row.status === "enabled"}
          onClick={() => {
            updateRow({ ...row, status: row.status === "enabled" ? "disabled" : "enabled" })
          }}
        />
        <Typography
          className={row.status === "enabled" ? undefined : classes.disabledText}
          variant={"body2"}
          onClick={() => {
            if (row.status === "disabled") {
              updateRow({ ...row, status: "enabled" })
            }
          }}
        >
          Send every
        </Typography>
        <TextFieldLikeLabel
          width={4}
          labelClassName={classes.labelForRepeatEvery}
          value={everyText}
          onChange={onChange}
          onClick={() => {
            if (row.status === "disabled") {
              updateRow({ ...row, status: "enabled" })
            }
          }}
          editable
          disabled={row.status === "disabled"}
        />
        <FormControl fullWidth>
          <Select
            value={frequency.unit}
            onClick={() => {
              if (row.status === "disabled") {
                updateRow({ ...row, status: "enabled" })
              }
            }}
            onChange={(evt) => {
              console.log("update", row.id, "to", evt.target.value)
              updateRow({
                ...row,
                frequency: { ...frequency, unit: evt.target.value as RepeatUnitEnum },
              })
            }}
            inputProps={{ className: classes.dropdownForRepeatUnit }}
            variant={"outlined"}
            disabled={row.status === "disabled"}
          >
            {REPEAT_UNITS.map((u) => (
              <MenuItem key={u} value={u}>
                {unitToEnglish(u, frequency.every)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Gh>
    </Gv>
  )
}

const SlidingContainer: React.FunctionComponent<{
  isActiveView: boolean
  direction: "left" | "right"
  name: string
}> = ({ isActiveView, direction, name, children }) => {
  const [expand, setExpand] = useState(isActiveView)
  useEffect(() => {
    const timeout = setTimeout(() => setExpand(isActiveView), 500)
    return () => clearTimeout(timeout)
  }, [isActiveView])
  console.log(`sliding container for ${name}:`, { isActiveView, direction, expand })
  return (
    <Slide
      direction={direction}
      in={isActiveView}
      mountOnEnter={false}
      unmountOnExit={false}
      onTransitionEnd={() => setExpand(isActiveView)}
    >
      <div>
        <Collapse in={expand}>{children}</Collapse>
      </div>
    </Slide>
  )
}

const BookingsChunkifySelectView: React.FunctionComponent<{
  data: readonly BookingRealtyClientSchedule[]
  setSelection: (selection: ReadonlyMap<string, SchedulingRow>) => void
  isActiveView: boolean
  direction: "left" | "right"
}> = ({ data, setSelection, isActiveView, direction }) => {
  const classes = useStyles()
  const router = useRouter()
  const rows = data.map((b) => toSchedulingRow(b, SchedulingRowMeta.create()))
  const [rowById, setRowById] = useState(new Map(rows.map((r) => [r.id, r])))
  const idsInData = sortAndJoin(data.map((b) => b.booking.id))
  const idsInState = sortAndJoin(Array.from(rowById.keys()))
  useEffect(() => {
    if (idsInData === idsInState) {
      return
    }
    // bad usability but should be quite rare
    console.log("resetting all rows due to booking(s) appearing or disappearing in the data:", {
      had: idsInState,
      have: idsInData,
    })
    setRowById(new Map(rows.map((r) => [r.id, r])))
  }, [idsInData, idsInState, setRowById])
  const updateRow = (update: SchedulingRow) => {
    // updating a single row will cause every row to be re-rendered, but we expect few rows.
    const next = new Map(rowById)
    next.set(update.id, update)
    setRowById(next)
  }
  const meta = SchedulingRowMeta.builder()
    .withRender("frequency", (frequency, row) => (
      <FrequencyDropDown frequency={frequency} updateRow={updateRow} row={row} />
    ))
    .build()
  const numBookingsChosen = Array.from(rowById.values()).filter(
    (r) => r.status === "enabled"
  ).length
  return (
    <SlidingContainer
      isActiveView={isActiveView}
      direction={direction}
      name={"BookingsChunkifySelectView"}
    >
      <Gv spread>
        {rowById.size === 0 && (
          <Gh>
            <Typography variant={"body1"}>
              {"You have no long-term bookings to be split up."}
            </Typography>
          </Gh>
        )}
        {rowById.size > 1 && (
          <Gh>
            <Typography>
              {numBookingsChosen === 0 ? (
                "To continue, please choose at least one booking to be scheduled."
              ) : (
                <span>
                  You have chosen{" "}
                  {numBookingsChosen === 0
                    ? "none"
                    : numBookingsChosen >= rowById.size
                      ? "all"
                      : `${numBookingsChosen}`}{" "}
                  of the {numBookingsChosen >= rowById.size ? "" : `${rowById.size} `}bookings below
                  to be scheduled for invoicing.
                </span>
              )}
            </Typography>
          </Gh>
        )}
        <span />
        <EntityView
          embed
          tableProps={{
            dense: true,
            tableBodyClass: classes.tableBody,
            cellClass: () => classes.tableCell,
          }}
          onRowClick={(row) => console.log(row)}
          fields={["email", "startTs", "endTs", "realty", "frequency"]}
          meta={meta}
          useStream={() => ({ data: rowById, loading: false })}
          getEntities={() => Array.from(rowById.values())}
        />
        <div />
        <Gh>
          <ContainedTextButton
            disabled={numBookingsChosen <= 0}
            onClick={() => {
              setSelection(
                new Map(
                  Array.from(rowById.entries()).filter((entry) => entry[1].status === "enabled")
                )
              )
              Routes.go(router, "tweak", "on-click").then()
            }}
          >
            Continue
          </ContainedTextButton>
        </Gh>
        <div />
        {rowById.size > 0 && (
          <Gh>
            <Typography className={classes.helperText}>
              {"You will be able to preview the invoices before they are sent."}
            </Typography>
          </Gh>
        )}
      </Gv>
    </SlidingContainer>
  )
}

const BookingsChunkifyPreviewView: React.FunctionComponent<{
  data: readonly BookingRealtyClientSchedule[]
  selection: ReadonlyMap<string, SchedulingRow>
  isActiveView: boolean
  direction: "left" | "right"
}> = ({ selection, isActiveView, direction }) => {
  const router = useRouter()
  // create the invoice series for each booking if one doesn't exist
  // create the invoices for each booking, with auto-send disabled
  return (
    <SlidingContainer
      isActiveView={isActiveView}
      direction={direction}
      name={"BookingsChunkifyPreviewView"}
    >
      <Gv>
        <Gh>
          <Typography>{`Creating preview invoices for ${selection.size} ${pl(
            "recipient",
            selection.size
          )}...`}</Typography>
        </Gh>
        <Gh>
          <ContainedTextButton
            color={"secondary"}
            onClick={() => Routes.ungo(router, "on-click").then()}
          >
            Back
          </ContainedTextButton>
        </Gh>
      </Gv>
    </SlidingContainer>
  )
}

const BookingsChunkifyTweakView: React.FunctionComponent<{
  data: readonly BookingRealtyClientSchedule[]
  selection: ReadonlyMap<string, SchedulingRow>
  setSelection: (selection: ReadonlyMap<string, SchedulingRow>) => void
  isActiveView: boolean
  direction: "left" | "right"
}> = ({ isActiveView, direction, selection, setSelection, data }) => {
  const router = useRouter()
  const classes = useStyles()
  useEffect(() => {
    if (selection.size === 0 && isActiveView) {
      Routes.go(router, "new", "non-click").then(() =>
        console.log("navigated away from /tweak view because selection was empty")
      )
    }
  }, [selection.size, isActiveView])
  // compute how much $ has been invoiced already
  // compute the next invoice date for each booking
  // then have Heidi verify the amounts and dates as well as the recipients
  return (
    <SlidingContainer
      isActiveView={isActiveView}
      direction={direction}
      name={"BookingsChunkifyTweakView"}
    >
      {selection.size === 0 ? (
        <Gv>
          <Gh>
            <Typography>Loading...</Typography>
          </Gh>
        </Gv>
      ) : (
        <Gv>
          <Gh>
            <Typography>{`Computing invoice dates and amounts for ${selection.size} ${pl(
              "booking",
              selection.size
            )}...`}</Typography>
          </Gh>
          <Gh>
            <ContainedTextButton
              color={"secondary"}
              onClick={() => Routes.ungo(router, "on-click").then()}
            >
              Back
            </ContainedTextButton>
            <ContainedTextButton onClick={() => Routes.go(router, "preview", "on-click").then()}>
              Continue
            </ContainedTextButton>
          </Gh>
          <Gh>
            <Typography className={classes.helperText}>
              {"You will be able to preview the invoices before they are sent."}
            </Typography>
          </Gh>
        </Gv>
      )}
    </SlidingContainer>
  )
}

const BookingsChunkifyView: React.FunctionComponent<{
  data: readonly BookingRealtyClientSchedule[]
}> = ({ data }) => {
  const router = useRouter()
  const view = `${router.query.view}`
  const [selection, setSelection] = useState<ReadonlyMap<string, SchedulingRow>>(new Map())
  const order = ["select", "tweak", "preview"]
  const index = order.indexOf(view)
  return (
    <div>
      <Gv squish>
        <BookingsChunkifySelectView
          data={data}
          setSelection={setSelection}
          isActiveView={view === "new"}
          direction={"right"}
        />
        <BookingsChunkifyTweakView
          data={data}
          selection={selection}
          setSelection={setSelection}
          isActiveView={view === "tweak"}
          direction={index > 1 ? "right" : "left"}
        />
        <BookingsChunkifyPreviewView
          data={data}
          selection={selection}
          isActiveView={view === "preview"}
          direction={"left"}
        />
      </Gv>
    </div>
  )
}

const ScheduleNewInvoicesView: React.FunctionComponent = () => {
  const { data, loading } = useChunkableBookingStream()
  return (
    <Gh>
      <Gv squish>
        <Collapse in={loading}>
          <Gv>
            <Gh>
              <Typography>Loading...</Typography>
            </Gh>
          </Gv>
        </Collapse>
        <Collapse in={!!data}>
          <BookingsChunkifyView
            data={(data || []).filter((b) => moment(b.booking.endTs).isAfter(moment()))}
          />
        </Collapse>
      </Gv>
    </Gh>
  )
}

const ScheduleNewInvoicesPage: React.FunctionComponent = () => {
  if (!Env.dev && !AUTH0_BYPASS) {
    return <div />
  }

  return (
    <Layout restricted={true}>
      {
        <Card>
          <CardHeader title={"Schedule New Invoices"} />
          <CardContent>
            <ScheduleNewInvoicesView />
          </CardContent>
        </Card>
      }
    </Layout>
  )
}

export default ScheduleNewInvoicesPage
