import React from "react"
import { useRouter } from "next/router"
import Layout from "../../../layout"
import EntityViewSingle from "../../../entity-view/entity-view-single"
import ClientRenderMeta from "../../../entity-render/client-render"
import { useClientStreamOf, useUpdateClientFields } from "../../../../lib/data/client-ops"
import { Card, CardContent, CardHeader, Typography } from "@mui/material"

import makeStyles from "@mui/styles/makeStyles"
import Gv from "../../../grid/gv"
import EntityView from "../../../entity-view/entity-view"
import RealtyCompositeRenderMeta from "../../../entity-render/realty-render"
import { getRealties } from "../../../../lib/ktg/ktg-realty"
import { useRealtyStreamOfClient } from "../../../../lib/data/realty-ops"
import Gh from "../../../grid/gh"
import WithEntity from "../../../entity-view/with-entity"
import { getClient } from "../../../../lib/ktg/ktg-client"
import Client from "../../../../entity/client"
import ManagementRateEditorGotcha from "../../../booking-valuation/management-rate-editor-gotcha"
import { useInvoicesOfClient } from "../../../../lib/data/invoice-ops"
import InvoiceStubRenderMeta from "../../../entity-render/invoice-stub-render"
import { useDefaultBookingValuationStream } from "../../../../lib/data/booking-valuation-ops"
import { useAuth } from "../../../../lib/auth/auth-context"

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
  const { data: defaultBookingValuation } = useDefaultBookingValuationStream()

  if (!defaultBookingValuation) {
    return <span />
  }

  return <ManagementRateEditorGotcha client={client} />
}

const ClientPage: React.FunctionComponent = () => {
  const router = useRouter()
  const { ktg } = useAuth()
  const { id: idFromRouter } = router.query
  const id = typeof idFromRouter === "string" ? idFromRouter : undefined
  if (!id || !ktg) {
    return <span />
  }
  console.log("ktg is available")
  return <ClientPageImpl id={id} />
}

const ClientPageImpl: React.FunctionComponent<{ id: string }> = ({ id }) => {
  const classes = useStyles()
  const missing = ClientRenderMeta.missing()
  const { data: defaultBookingValuation } = useDefaultBookingValuationStream()
  const { data: clientData } = useClientStreamOf(id)
  const update = useUpdateClientFields()
  const client = clientData?.clients.first()
  if (!defaultBookingValuation || !client) {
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
                  useStream={() => ({ data: clientData, loading: false })}
                  getEntity={(data) => (data ? getClient(data, `${id}`) : missing)}
                  fields={["name", "phoneNumber", "email", "ignored"]}
                  update={async (prev, next) => {
                    await update(prev, next)
                  }}
                  embed
                />
              </Gh>
              <Gh left>
                <div>
                  <WithEntity
                    meta={ClientRenderMeta.create()}
                    useStream={() => ({ data: clientData, loading: false })}
                    getEntity={(data) => (data ? getClient(data, `${id}`) : missing)}
                    component={ClientManagementRateEditor}
                    toComponentProps={(data) => ({
                      defaultValuation: defaultBookingValuation,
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
