import React from "react"
import { useRouter } from "next/router"
import Layout from "../../../layout"
import EntityView from "../../../entity-view/entity-view"
import Booking from "../../../../entity/booking"
import {
  KooptianRealties,
  useRealtyStream,
  useUpsertRealtyClients,
} from "../../../../lib/data/realty-ops"
import Realty from "../../../../entity/realty"
import { getBookings, getRealty } from "../../../../lib/ktg/ktg-realty"
import BookingRenderMeta from "../../../entity-render/booking-render"
import Gv from "../../../grid/gv"
import Gh from "../../../grid/gh"
import TextFieldWithActions from "../../../text-field-with-actions/text-field-with-actions"
import RealtyComposite, {
  getCleaningFeeCents,
  toRealty,
  toRealtyComposite,
} from "../../../../entity/realty-composite"
import WithEntity from "../../../entity-view/with-entity"
import RealtyCompositeRenderMeta from "../../../entity-render/realty-render"
import { beOrElse } from "../../../../lib/nulls"
import { useValuationStore } from "../../../../lib/data/store/valuation-store-context"
import Client from "../../../../entity/client"
import { getFallbackCleaningFeeCents } from "../../../../lib/invoice/booking-computation"
import { NUMBER_WITH_HUNDREDTHS } from "../../../../lib/text/text"
import { useKooptian } from "../../../../lib/auth/auth-context"
import { Card, CardContent, CardHeader } from "@material-ui/core"

const CleaningFeeEditorImpl: React.FunctionComponent<{ realty: Realty; client: Client }> = ({
  realty,
  client,
}) => {
  const valuationStore = useValuationStore()
  const { data: valuationDefault } = valuationStore.getOrCreateBookingValuationForClient(client)
  const kooptian = useKooptian()
  const updateRealty = useUpsertRealtyClients()

  if (!valuationDefault || !kooptian) {
    return <span />
  }
  const onSave = async (value: string) => {
    const modified = { ...realty, customCleaningFeeCents: Number(value) }
    await updateRealty(kooptian, [toRealtyComposite(modified, client)])
  }

  const cleaningFee = beOrElse(
    getCleaningFeeCents(realty),
    getFallbackCleaningFeeCents(valuationDefault)
  )

  return (
    <TextFieldWithActions
      label={"Cleaning Fee"}
      defaultValue={`${cleaningFee}`}
      onSave={onSave}
      render={{
        allowInput: (s) => !!s.match(NUMBER_WITH_HUNDREDTHS),
        valueToRendering: (s) => `${Number(s) / 100}`,
        renderingToValue: (s) => `${Number(s) * 100}`,
      }}
      textFieldProps={{
        adornWithDollar: true,
        numeric: true,
      }}
    />
  )
}

const CleaningFeeEditor: React.FunctionComponent<{ entity: RealtyComposite }> = ({
  entity: realty,
}) => {
  const client = realty.client
  if (!client) {
    return <span />
  }
  return <CleaningFeeEditorImpl client={client} realty={toRealty(realty)} />
}

const RealtyPage: React.FunctionComponent = () => {
  const router = useRouter()
  const { id: idFromRouter } = router.query
  const id = `${idFromRouter}`

  return (
    <Layout restricted={true}>
      <Gv>
        <Gh>TD: hey Mike/Nia. This page is ugly. Will complete it later.</Gh>
        <Card>
          <CardHeader title={"Property Settings"} />
          <CardContent>
            <Gh>
              <WithEntity
                meta={RealtyCompositeRenderMeta.create()}
                useStream={useRealtyStream}
                getEntity={(data) => getRealty(data, id)}
                component={CleaningFeeEditor}
              />
            </Gh>
          </CardContent>
        </Card>
        <EntityView<Booking, KooptianRealties, RealtyComposite>
          useStream={useRealtyStream}
          getParent={(data) => getRealty(data, `${id}`)}
          getEntities={(data) => getBookings(data, `${id}`)}
          fields={["startTs", "endTs", "guest"]}
          meta={BookingRenderMeta.create()}
        />
      </Gv>
    </Layout>
  )
}
export default RealtyPage
