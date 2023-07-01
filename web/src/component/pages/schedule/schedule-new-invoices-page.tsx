import React, { useCallback, useState } from "react"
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
}))

type InvoiceFrequency = {
  every: number
  unit: RepeatUnitEnum
  whenFirstOccurrence: Timestamp
}

interface GuestInvoiceFrequency extends Entity<GuestInvoiceFrequency> {
  readonly kind: "guest"
  readonly id: string
  readonly email: string
  readonly name: string
  readonly startTs: Timestamp
  readonly endTs: Timestamp
  readonly realty: string
  readonly frequency: InvoiceFrequency
}

const GuestMeta = entityMetaFactory<GuestInvoiceFrequency>(() => ({
  sort: ["email"],
  kind: "booking",
  words: {
    singular: "guest",
    plural: "guests",
  },
  fields: {
    email: { name: "Guest" },
    name: { name: "Name" },
    startTs: { name: "Check-In", contentType: "timestamp" },
    endTs: { name: "Check-Out", contentType: "timestamp" },
    realty: { name: "Property" },
    frequency: { name: "Frequency", contentType: "complex", modifiable: true },
  },
}))

const toGuestInvoiceFrequency = (
  b: BookingRealtyClientSchedule,
  meta: EntityMeta<GuestInvoiceFrequency>
): GuestInvoiceFrequency => ({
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

const BookingsChunkifyView: React.FunctionComponent<{
  data: readonly BookingRealtyClientSchedule[]
}> = ({ data }) => {
  const classes = useStyles()
  const isPlural = data?.length !== 1
  const meta = GuestMeta.builder()
    .withRender("frequency", (f) => {
      const [every, setEvery] = useState(f.every)
      const [everyText, setEveryText] = useState(`${f.every}`)
      const [unit, setUnit] = useState(f.unit)
      const onChange = useCallback(
        (every: string) => {
          if (every === "") {
            setEveryText("")
            return
          }
          const n = parseInt(every)
          if (isNaN(n)) {
            return
          }
          setEveryText(every)
          setEvery(n)
        },
        [setEvery]
      )
      return (
        <Gv>
          <Gh>
            Every
            <TextFieldLikeLabel
              width={4}
              labelClassName={classes.labelForRepeatEvery}
              value={everyText}
              onChange={onChange}
              editable
            />
            <FormControl fullWidth>
              <Select
                value={unit}
                onChange={() => setUnit(unit)}
                inputProps={{ className: classes.dropdownForRepeatUnit }}
                variant={"outlined"}
              >
                {REPEAT_UNITS.map((u) => (
                  <MenuItem key={u} value={u}>
                    {unitToEnglish(u, every)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Gh>
        </Gv>
      )
    })
    .build()
  return (
    <Gv spread>
      <Gh>
        <Typography variant={"body1"}>
          {data?.length !== 0
            ? `Please specify how often to send invoices for ${
              isPlural ? "these" : "this"
            } booking${isPlural ? "s" : ""}.`
            : "You have no long-term bookings to be split up."}
        </Typography>
      </Gh>
      <span />
      <EntityView
        embed
        onRowClick={(row) => console.log(row)}
        fields={["email", "startTs", "endTs", "realty", "frequency"]}
        meta={meta}
        useStream={() => ({ data, loading: false })}
        getEntities={() => data.map((b) => toGuestInvoiceFrequency(b, meta))}
      />
      {data.map((value) => (
        <div key={value.booking.id}></div>
      ))}
    </Gv>
  )
}

const ScheduleNewInvoicesView: React.FunctionComponent = () => {
  const { data, loading } = useChunkableBookingStream()
  return (
    <Gh>
      <Gv>
        <Collapse in={loading}>
          <Gv>
            <Typography>Loading...</Typography>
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
