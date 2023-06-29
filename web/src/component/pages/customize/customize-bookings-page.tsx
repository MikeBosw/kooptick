import React from "react"
import Layout from "../../layout"
import { Env } from "../../../lib/env/env"
import { AUTH0_BYPASS } from "../../../lib/auth/auth-dev"
import { Card, CardContent, Collapse, Typography } from "@mui/material"
import Gv from "../../grid/gv"
import { BookingRealtyClient, useChunkableBookingStream } from "../../../lib/data/booking-chunk-ops"
import EntityView from "../../entity-view/entity-view"
import BookingRenderMeta from "../../entity-render/booking-render"

const BookingsChunkifyView: React.FunctionComponent<{
  data: readonly BookingRealtyClient[]
}> = ({ data }) => {
  const isPlural = data?.length !== 1
  return (
    <Gv>
      <Typography variant={"body1"}>
        {data?.length !== 0
          ? `Please specify how often to send invoices to ${isPlural ? "each" : "this"} guest${
            isPlural ? " below" : ""
          }.`
          : "You have no long-term bookings to be split up."}
      </Typography>
      <EntityView
        embed
        onRowClick={() => undefined}
        fields={["guestEmail", "startTs", "endTs"]}
        meta={BookingRenderMeta.create()}
        useStream={() => ({ data, loading: false })}
        getEntities={() => data.map((b) => b.booking)}
      />
      {data.map((value) => (
        <div key={value.booking.id}></div>
      ))}
    </Gv>
  )
}

const CustomizeBookingsPage: React.FunctionComponent = () => {
  if (!Env.dev && !AUTH0_BYPASS) {
    return <div />
  }

  const { data, loading } = useChunkableBookingStream()

  return (
    <Layout restricted={true}>
      <Card title={"Customize Bookings"}>
        <CardContent>
          <Collapse in={loading}>
            <Gv>
              <Typography>Loading...</Typography>
            </Gv>
          </Collapse>
          <Collapse in={!!data}>
            <BookingsChunkifyView data={data || []} />
          </Collapse>
        </CardContent>
      </Card>
    </Layout>
  )
}

export default CustomizeBookingsPage
