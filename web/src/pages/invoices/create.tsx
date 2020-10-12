import Layout from "../../component/layout"
import React, { useState } from "react"
import WhenReady from "../../component/when-ready"
import { Card, CardContent, CardHeader, Grid, Theme } from "@material-ui/core"
import { makeStyles } from "@material-ui/core/styles"
import EntityView from "../../component/entity-view/entity-view"
import BookingRenderMeta from "../../component/entity-render/booking-render"
import Client from "../../entity/client"
import Booking from "../../entity/booking"
import Activity from "../../entity/activity"
import { KooptianClients, useClientStream } from "../../lib/data/client-ops"
import { getClients } from "../../lib/ktg/ktg-client"
import ClientRenderMeta from "../../component/entity-render/client-render"

const useStyles = makeStyles((theme: Theme) => ({
  createInvoiceCard: {
    width: "80vw",
  },
  selectClientView: {
    height: "45vh",
    width: "100%",
  },
  selectClientTable: {
    height: "35vh",
    width: "40vw",
  },
}))

const SelectBookings: React.FunctionComponent = () => {
  const classes = useStyles()
  return (
    <Card className={classes.createInvoiceCard}>
      <CardHeader title={"Select Bookings"} />
      <CardContent>
        <Grid
          container
          direction={"column"}
          justify={"center"}
          alignContent={"center"}
          alignItems={"center"}
          spacing={1}
        >
          ...bookings go here...
        </Grid>
      </CardContent>
    </Card>
  )
}

const SelectActivities: React.FunctionComponent = () => {
  const classes = useStyles()
  return (
    <Card className={classes.createInvoiceCard}>
      <CardHeader title={"Select Activities"} />
      <CardContent>
        <Grid
          container
          direction={"column"}
          justify={"center"}
          alignContent={"center"}
          alignItems={"center"}
          spacing={1}
        >
          ...activities go here...
        </Grid>
      </CardContent>
    </Card>
  )
}

const SelectClient: React.FunctionComponent = () => {
  const classes = useStyles()
  return (
    <Card className={classes.createInvoiceCard}>
      <CardHeader title={"Which client's invoice is this?"} />
      <CardContent className={classes.selectClientView}>
        <Grid
          container
          direction={"column"}
          alignContent={"stretch"}
          alignItems={"stretch"}
          spacing={1}
        >
          <Grid item>
            <EntityView<Client, KooptianClients>
              useStream={useClientStream}
              getEntities={getClients}
              fields={["firstName", "lastName"]}
              meta={ClientRenderMeta}
              embed={true}
              tableBodyClass={classes.selectClientTable}
            />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}

const CreateInvoicePage: React.FunctionComponent = () => {
  const classes = useStyles()
  const { client, setClient } = useState<Client>()
  const { bookings, setBookings } = useState<ReadonlyArray<Booking>>()
  const { activities, setActivities } = useState<ReadonlyArray<Activity>>()
  return (
    <Layout restricted={true} center={false}>
      <WhenReady loading={false}>
        <Grid
          container
          direction={"column"}
          justify={"center"}
          alignContent={"center"}
          alignItems={"center"}
          spacing={2}
        >
          <Grid item>
            <Card className={classes.createInvoiceCard}>
              <CardHeader title={"New Invoice"} />
            </Card>
          </Grid>
          {!client && (
            <Grid item>
              <SelectClient />
            </Grid>
          )}
          {client && !bookings && (
            <Grid item>
              <SelectBookings />
            </Grid>
          )}
          {client && !activities && (
            <Grid item>
              <SelectActivities />
            </Grid>
          )}
        </Grid>
      </WhenReady>
    </Layout>
  )
}

export default CreateInvoicePage
