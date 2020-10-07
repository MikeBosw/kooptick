import Layout from "../../../component/layout"
import React, { useEffect, useState } from "react"
import { useRouter } from "next/router"
import { RealtyBookings, useClientStream } from "../../../lib/data/data-ops"
import WhenReady from "../../../component/when-ready"
import { Card, CardContent, Grid, Typography } from "@material-ui/core"
import { BasicColumn, BasicTable } from "../../../component/basic-table/basic-table"
import { makeStyles } from "@material-ui/core/styles"
import Booking from "../../../entity/booking"

const useStyles = makeStyles(() => ({
  bookingView: {
    width: "80vw",
    height: "75vh",
    textAlign: "left",
  },
}))

const BookingTable: React.FunctionComponent<{ realty?: RealtyBookings }> = ({ realty }) => {
  const classes = useStyles()
  const router = useRouter()
  const [selection, setSelection] = useState("")

  useEffect(() => {
    if (!selection) {
      return
    }
    router.push(`/bookings/${selection}`).then()
  }, [selection])

  const columns: BasicColumn<Booking>[] = [
    { field: "id", label: "ID", hidden: true },
    {
      field: "startTs",
      label: "Start",
      render: (row) => new Date(row.startTs).toLocaleDateString(),
    },
    { field: "endTs", label: "End", render: (row) => new Date(row.endTs).toLocaleDateString() },
  ]

  const rows: ReadonlyArray<Booking> = realty?.bookings || []

  return (
    <div className={classes.bookingView}>
      <Card>
        <CardContent>
          <Grid container direction={"column"}>
            <Grid item>
              <BasicTable
                title={realty ? "Bookings for this property" : "Not found"}
                subtitle={`${realty?.realty.name || "Unknown property."}`}
                rows={rows}
                columns={columns}
                maxTableContainerHeight={"50vh"}
                onRowClick={(row) => setSelection(selection || row.id)}
              />
            </Grid>
            <Grid item justify={"center"} alignContent={"stretch"}>
              {!realty && (
                <Typography style={{ textAlign: "center" }}>
                  It looks like this property does not exist.
                </Typography>
              )}
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </div>
  )
}

const RealtyPage: React.FunctionComponent = () => {
  const { data, error, loading } = useClientStream()
  const router = useRouter()

  const { id } = router.query
  const realty = data?.realties.find((r) => r.realty.id === id)

  return (
    <Layout restricted={true} stretch={!loading}>
      <WhenReady loading={loading} error={error} text={"Loading property..."}>
        <Grid
          container
          direction={"column"}
          justify={"center"}
          alignContent={"center"}
          alignItems={"center"}
          spacing={1}
        >
          <Grid item>
            <BookingTable realty={realty} />
          </Grid>
        </Grid>
      </WhenReady>
    </Layout>
  )
}

export default RealtyPage
