import React from "react"
import { useRouter } from "next/router"
import Layout from "../../../layout"
import EntityView from "../../../entity-view/entity-view"
import Booking, { isCancellation } from "../../../../entity/booking"
import { KooptianRealties } from "../../../../lib/data/realty-ops"
import { getBookings, getRealty } from "../../../../lib/ktg/ktg-realty"
import BookingRenderMeta from "../../../entity-render/booking-render"
import Gv from "../../../grid/gv"
import Gh from "../../../grid/gh"
import RealtyComposite, { toRealty } from "../../../../entity/realty-composite"
import WithEntity from "../../../entity-view/with-entity"
import RealtyCompositeRenderMeta from "../../../entity-render/realty-render"
import { Card, CardContent, CardHeader } from "@material-ui/core"
import CleaningFeeEditorGotcha from "./cleaning-fee-editor-gotcha"
import { useFreshBookingStream } from "../../../../lib/data/booking-ops"

const CleaningFeeEditor: React.FunctionComponent<{ entity: RealtyComposite }> = ({
  entity: realty,
}) => {
  const client = realty.client
  if (!client) {
    return <span />
  }
  return <CleaningFeeEditorGotcha realty={toRealty(realty)} />
}

const RealtyPage: React.FunctionComponent = () => {
  const router = useRouter()
  const { id: idFromRouter } = router.query
  const id = `${idFromRouter}`

  return (
    <Layout restricted={true}>
      <Gv>
        <Card>
          <CardHeader title={"Property Settings"} />
          <CardContent>
            <Gh>
              <WithEntity
                meta={RealtyCompositeRenderMeta.create()}
                useStream={() => useFreshBookingStream()}
                getEntity={(data) => getRealty(data, id)}
                component={CleaningFeeEditor}
              />
            </Gh>
          </CardContent>
        </Card>
        <EntityView<Booking, KooptianRealties, RealtyComposite>
          useStream={() => useFreshBookingStream()}
          getParent={(data) => getRealty(data, `${id}`)}
          getEntities={(data) => getBookings(data, `${id}`)?.filter((b) => !isCancellation(b))}
          fields={["startTs", "endTs", "guest"]}
          meta={BookingRenderMeta.create()}
        />
      </Gv>
    </Layout>
  )
}
export default RealtyPage
