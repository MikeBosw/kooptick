import Layout from "../../../component/layout"
import React from "react"
import { useRouter } from "next/router"
import { Grid } from "@material-ui/core"
import Booking, { BookingMeta } from "../../../entity/booking"
import EntityView from "../../../component/entity-view/entity-view"
import { getBookings } from "../../../lib/ktg/ktg-realty"

const RealtyPage: React.FunctionComponent = () => {
  const router = useRouter()
  const { id } = router.query
  return (
    <Layout restricted={true}>
      <Grid
        container
        direction={"column"}
        justify={"center"}
        alignContent={"center"}
        alignItems={"center"}
        spacing={1}
      >
        <Grid item>
          <EntityView<Booking>
            getEntities={(data) => getBookings(data, `${id}`)}
            fields={["startTs", "endTs"]}
            meta={BookingMeta}
          />
        </Grid>
      </Grid>
    </Layout>
  )
}

export default RealtyPage
