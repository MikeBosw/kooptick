import React from "react"
import { useRouter } from "next/router"
import Layout from "../../../layout"
import EntityViewSingle from "../../../entity-view/entity-view-single"
import ClientRenderMeta from "../../../entity-render/client-render"
import { useClientStreamOf } from "../../../../lib/data/client-ops"
import { Card, CardContent, CardHeader, Typography } from "@material-ui/core"

import { makeStyles } from "@material-ui/core/styles"
import Gv from "../../../grid/gv"
import EntityView from "../../../entity-view/entity-view"
import RealtyCompositeRenderMeta from "../../../entity-render/realty-render"
import { getRealties } from "../../../../lib/ktg/ktg-realty"
import { useRealtyStreamOfClient } from "../../../../lib/data/realty-ops"
import Gh from "../../../grid/gh"
import WithEntity from "../../../entity-view/with-entity"
import { getClient } from "../../../../lib/ktg/ktg-client"
import Client from "../../../../entity/client"
import { useValuationStore } from "../../../../lib/data/store/valuation-store-context"
import ManagementRateEditorGotcha from "../../../booking-valuation/management-rate-editor-gotcha"
import { useInvoicesOfClient } from "../../../../lib/data/invoice-ops"
import InvoiceStubRenderMeta from "../../../entity-render/invoice-stub-render"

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
}> = ({ entity: client }) => {
  const valuationStore = useValuationStore()
  const { data: defaultValuation } = valuationStore.getOrCreateBookingDefault()

  if (!defaultValuation) {
    return <span />
  }

  return <ManagementRateEditorGotcha client={client} />
}

const ClientPage: React.FunctionComponent = () => {
  const router = useRouter()
  const { id: idFromRouter } = router.query
  const id = typeof idFromRouter === "string" ? idFromRouter : undefined
  if (!id) {
    return <span />
  }
  return <ClientPageImpl id={id} />
}

const ClientPageImpl: React.FunctionComponent<{ id: string }> = ({ id }) => {
  const classes = useStyles()
  const missing = ClientRenderMeta.missing()
  const valuationStore = useValuationStore()
  const { data: clients } = useClientStreamOf(id)
  const { data: defaultValuation } = valuationStore.getOrCreateBookingDefault()
  const client = clients?.clients.first()
  if (!defaultValuation || !client) {
    return <span />
  }
  return (
    <Layout restricted={true}>
      <Card>
        <CardHeader title={"Manage Client"} />
        <CardContent>
          <div className={classes.clientInfoContainer}>
            <Gv spacious>
              <Gh left>
                <EntityViewSingle
                  meta={ClientRenderMeta.create()}
                  getEntity={(data) => data.clients.find((c) => c.id === id) || missing}
                  useStream={() => useClientStreamOf(id)}
                  fields={["name", "phoneNumber", "email"]}
                  update={async () => undefined}
                  embed
                />
              </Gh>
              <Gh left>
                <div>
                  <WithEntity
                    meta={ClientRenderMeta.create()}
                    useStream={() => useClientStreamOf(id)}
                    getEntity={(data) => getClient(data, `${id}`)}
                    component={ClientManagementRateEditor}
                    toComponentProps={(data) => ({
                      defaultValuation,
                      clientValuation: data?.bookingValuationByClientId.get(`${id}`),
                    })}
                  />
                </div>
              </Gh>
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
                useStream={() => useRealtyStreamOfClient("NOT_FOR_INVOICING")(client)}
                getEntities={(data) => getRealties(data)?.filter((r) => r.client?.id === id)}
              />
              <Typography variant={"h6"} style={{ fontWeight: "normal" }}>
                Invoices
              </Typography>
              <EntityView
                style={{ height: "30em" }}
                embed
                fields={["name", "date", "emails"]}
                meta={InvoiceStubRenderMeta.create()}
                useStream={() => useInvoicesOfClient(id)}
                getEntities={(data) => data.invoices}
              />
            </Gv>
          </div>
        </CardContent>
      </Card>
    </Layout>
  )
}

export default ClientPage
