import React from "react"
import Layout from "../../layout"
import { Env } from "../../../lib/env/env"
import { AUTH0_BYPASS } from "../../../lib/auth/auth-dev"
import { Card, CardContent, CardHeader, Collapse, Typography } from "@mui/material"
import Gv from "../../grid/gv"
import { BookingRealtyClient, useChunkableBookingStream } from "../../../lib/data/booking-chunk-ops"
import EntityView from "../../entity-view/entity-view"
import { Entity, entityMetaFactory } from "../../../entity/entity"
import moment from "moment"
import { Timestamp } from "../../../lib/typing/timestamp"
import { RepeatUnitEnum } from "../../../generated/graphql"
import Gh from "../../grid/gh"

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

const BookingsChunkifyView: React.FunctionComponent<{
  data: readonly BookingRealtyClient[]
}> = ({ data }) => {
  const isPlural = data?.length !== 1
  const meta = GuestMeta.builder()
    .withRender("frequency", (f) => (
      <div>{`Every${f.every === 1 ? "" : f.every} ${f.unit}${f.every > 1 ? "s" : ""}`}</div>
    ))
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
        onRowClick={(r) => console.log({ r })}
        fields={["email", "startTs", "endTs", "realty", "frequency"]}
        meta={meta}
        useStream={() => ({ data, loading: false })}
        getEntities={() =>
          data.map((b) => {
            const email = b.booking.guestEmail || ""
            const name = b.booking.guest || ""
            const startTs = b.booking.startTs
            const endTs = b.booking.endTs
            const realty = b.realty.name
            const repeatEvery = b.schedule?.repeat_every || 1
            const repeatUnit = (b.schedule?.repeat_unit || "month") as RepeatUnitEnum
            const guest: GuestInvoiceFrequency = {
              kind: "guest",
              email,
              name,
              meta,
              id: b.booking.id,
              startTs,
              endTs,
              realty,
              frequency: {
                every: repeatEvery,
                unit: repeatUnit,
                whenFirstOccurrence: b.schedule?.when_first_occurrence || moment(startTs),
              },
            }
            return guest
          })
        }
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
