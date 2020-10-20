import React from "react"
import { useRouter } from "next/router"
import Layout from "../../../layout"
import { Grid } from "@material-ui/core"
import EntityView from "../../../entity-view/entity-view"
import Booking from "../../../../entity/booking"
import { KooptianRealties, useRealtyStream } from "../../../../lib/data/realty-ops"
import Realty from "../../../../entity/realty"
import { getBookings, getRealty } from "../../../../lib/ktg/ktg-realty"
import BookingRenderMeta from "../../../entity-render/booking-render"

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
            meta={BookingRenderMeta.create()}
          />
        </Grid>
      </Grid>
    </Layout>
  )
}
export default RealtyPage
