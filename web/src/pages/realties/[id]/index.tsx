import Layout from "../../../component/layout"
import React from "react"
import { useRouter } from "next/router"
import { Grid } from "@material-ui/core"
import Booking from "../../../entity/booking"
import EntityView from "../../../component/entity-view/entity-view"
import { getBookings, getRealty } from "../../../lib/ktg/ktg-realty"
import { KooptianRealties, useRealtyStream } from "../../../lib/data/realty-ops"
import BookingRenderMeta from "../../../component/entity-render/booking-render"
import Realty from "../../../entity/realty"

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
          <EntityView<Booking, KooptianRealties, Realty>
            useStream={useRealtyStream}
            getParent={(data) => getRealty(data, `${id}`)}
            getEntities={(data) => getBookings(data, `${id}`)}
            fields={["startTs", "endTs", "guest"]}
            meta={BookingRenderMeta}
          />
        </Grid>
      </Grid>
    </Layout>
  )
}

export default RealtyPage
