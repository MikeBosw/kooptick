import React from "react"
import { useRouter } from "next/router"
import Layout from "../../../component/layout"
import { makeStyles } from "@material-ui/core/styles"
import { Card, CardContent, CardHeader, Grid, Theme } from "@material-ui/core"
import Client from "../../../entity/client"
import Booking from "../../../entity/booking"
import Activity from "../../../entity/activity"

const useStyles = makeStyles((theme: Theme) => ({}))

type InvoiceCompositeDraft = {
  client: Client
  bookings?: Booking[]
  activities?: Activity[]
}

const SelectBookings: React.FunctionComponent<{
  updateInvoice: (transform: (invoice: InvoiceCompositeDraft) => InvoiceCompositeDraft) => void
}> = ({ updateInvoice }) => {
  const classes = useStyles()
  return (
    <Card>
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

const SelectActivities: React.FunctionComponent<{
  updateInvoice: (transform: (invoice: InvoiceCompositeDraft) => InvoiceCompositeDraft) => void
}> = ({ updateInvoice }) => {
  const classes = useStyles()
  return (
    <Card>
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

const InvoiceEditPage: React.FunctionComponent = () => {
  const router = useRouter()
  const { id } = router.query
  return (
    <Layout restricted={true}>
      <div>...editing of invoice {id} goes here...</div>
    </Layout>
  )
}

export default InvoiceEditPage
