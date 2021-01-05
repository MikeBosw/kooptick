import React from "react"
import { useRouter } from "next/router"
import Layout from "../../../layout"
import EntityViewSingle from "../../../entity-view/entity-view-single"
import ClientRenderMeta from "../../../entity-render/client-render"
import { useClientStream, useUpdateClient } from "../../../../lib/data/client-ops"
import { Card, CardContent, CardHeader, Typography } from "@material-ui/core"

import { makeStyles } from "@material-ui/core/styles"
import Gv from "../../../grid/gv"
import EntityView from "../../../entity-view/entity-view"
import RealtyCompositeRenderMeta from "../../../entity-render/realty-render"
import { getRealties } from "../../../../lib/ktg/ktg-realty"
import { useRealtyStream } from "../../../../lib/data/realty-ops"
import Gh from "../../../grid/gh"
import WithEntity from "../../../entity-view/with-entity"
import { getClient } from "../../../../lib/ktg/ktg-client"
import Client from "../../../../entity/client"
import { useValuationStore } from "../../../../lib/data/store/valuation-store-context"
import BookingValuation from "../../../../entity/booking-valuation"
import uuid4 from "../../../../lib/uuid4"
import { bookingValuationCopy } from "../../../../lib/invoice/booking-computation"
import ManagementRateEditor from "../../../booking-valuation/management-rate-editor"

const useStyles = makeStyles(() => ({
  clientInfoContainer: {
    width: "60vw",
  },
  realtyTable: {
    height: "14vh",
  },
}))

const ClientManagementRateEditor: React.FunctionComponent<{
  entity: Client
  defaultValuation: BookingValuation
  clientValuation: BookingValuation | undefined
}> = ({ entity: client, defaultValuation, clientValuation }) => {
  const router = useRouter()
  const updateClient = useUpdateClient()
  const valuationStore = useValuationStore()
  const { data: valuation } = valuationStore.getOrCreateBookingValuationForClient(
    client,
    clientValuation || bookingValuationCopy(defaultValuation, { id: uuid4(), isDefault: false })
  )

  if (!valuation) {
    return <span />
  }
  const applyUpdate = async (newValuation: BookingValuation) =>
    await updateClient({ ...client }, newValuation)
  const startInEditModeAndGrabFocus = !!window && window.location.hash === "#managementRate"

  return (
    <ManagementRateEditor
      onValuationUpdated={applyUpdate}
      valuation={valuation}
      startInEditModeAndGrabFocus={startInEditModeAndGrabFocus}
    />
  )
}

const ClientPage: React.FunctionComponent = () => {
  const classes = useStyles()
  const router = useRouter()
  const { id } = router.query
  const missing = ClientRenderMeta.missing()
  const valuationStore = useValuationStore()
  const { data: defaultValuation } = valuationStore.getOrCreateBookingDefault()
  if (!defaultValuation) {
    return <span />
  }
  return (
    <Layout restricted={true}>
      <Card>
        <CardHeader title={"Client Details"} />
        <CardContent>
          <div className={classes.clientInfoContainer}>
            <Gv spacious>
              <Gh left>
                <EntityViewSingle
                  meta={ClientRenderMeta.create()}
                  getEntity={(data) => data.clients.find((c) => c.id === id) || missing}
                  useStream={useClientStream}
                  fields={["name", "phoneNumber", "email"]}
                  update={async () => undefined}
                  embed
                />
              </Gh>
              <Gh left>
                <div style={{ paddingLeft: "12px" }}>
                  <WithEntity
                    meta={ClientRenderMeta.create()}
                    useStream={useClientStream}
                    getEntity={(data) => getClient(data, `${id}`)}
                    component={ClientManagementRateEditor}
                    toComponentProps={(data) => ({
                      defaultValuation,
                      clientValuation: data?.bookingValuationByClientId.get(`${id}`),
                    })}
                  />
                </div>
              </Gh>

              <span />

              <Typography variant={"h6"} style={{ fontWeight: "normal" }}>
                Properties Owned
              </Typography>
              <EntityView
                tableProps={{ tableBodyClass: classes.realtyTable, dense: true }}
                embed
                fields={["name", "address"]}
                getParent={(data) =>
                  data.realties.map((r) => r.client).find((c) => c?.id === id) || missing
                }
                meta={RealtyCompositeRenderMeta.create()}
                useStream={useRealtyStream}
                getEntities={(data) => getRealties(data)?.filter((r) => r.client?.id === id)}
              />
            </Gv>
          </div>
        </CardContent>
      </Card>
    </Layout>
  )
}
export default ClientPage
