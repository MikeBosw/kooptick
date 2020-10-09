import Layout from "../../../component/layout"
import React from "react"
import { useRouter } from "next/router"
import { Grid } from "@material-ui/core"
import Booking from "../../../entity/booking"
import EntityView from "../../../component/entity-view/entity-view"
import { getBookings } from "../../../lib/ktg/ktg-realty"
import { KooptianRealties, useRealtyStream } from "../../../lib/data/realty-ops"
import BookingRenderMeta from "../../../component/entity-render/booking-render"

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
          <EntityView<Booking, KooptianRealties>
            useStream={useRealtyStream}
            getEntities={(data) => getBookings(data, `${id}`)}
            fields={["startTs", "endTs"]}
            meta={BookingRenderMeta}
          />
        </Grid>
      </Grid>
    </Layout>
  )
}

export default RealtyPage
