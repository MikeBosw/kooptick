import React from "react"
import { useRouter } from "next/router"
import Layout from "../../../layout"
import EntityViewSingle from "../../../entity-view/entity-view-single"
import ClientRenderMeta from "../../../entity-render/client-render"
import { useClientStream, useUpdateClient } from "../../../../lib/data/client-ops"
import { Card, CardContent, CardHeader, Theme, Typography } from "@material-ui/core"

import { makeStyles } from "@material-ui/core/styles"
import Gv from "../../../grid/gv"
import EntityView from "../../../entity-view/entity-view"
import RealtyCompositeRenderMeta from "../../../entity-render/realty-render"
import { getRealties } from "../../../../lib/ktg/ktg-realty"
import { useRealtyStream } from "../../../../lib/data/realty-ops"
import Gh from "../../../grid/gh"
import TextFieldWithActions from "../../../text-field-with-actions/text-field-with-actions"
import WithEntity from "../../../entity-view/with-entity"
import { getClient } from "../../../../lib/ktg/ktg-client"
import Client from "../../../../entity/client"
import { NUMBER_WITH_HUNDREDTHS } from "../../../../lib/text/text"

const useStyles = makeStyles((theme: Theme) => ({
  clientInfoContainer: {
    width: "60vw",
  },
  realtyTable: {
    height: "14vh",
  },
}))

const ManagementRateEditor: React.FunctionComponent<{ entity: Client }> = ({ entity: client }) => {
  const updateClient = useUpdateClient()
  return (
    <TextFieldWithActions
      defaultValue={`${client.managementRate}`}
      onSave={async (r) => {
        if (isNaN(Number(r))) {
          throw new Error("Must be numeric.")
        }
        await updateClient({ ...client, managementRate: isNaN(Number(r)) ? undefined : Number(r) })
      }}
      render={{
        allowInput: (s) => !!s.match(NUMBER_WITH_HUNDREDTHS),
        valueToRendering: (s) => `${Math.round(Number(s) * 10000) / 100}`,
        renderingToValue: (s) => `${Number(s) / 100}`,
      }}
      textFieldProps={{
        adornWithPercent: true,
        numeric: true,
      }}
    />
  )
}

const ClientPage: React.FunctionComponent = () => {
  const classes = useStyles()
  const router = useRouter()
  const { id } = router.query
  const missing = ClientRenderMeta.missing()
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

              <span />

              <Typography variant={"h6"} style={{ fontWeight: "normal" }}>
                Management Rate
              </Typography>

              <Gh left>
                <WithEntity
                  meta={ClientRenderMeta.create()}
                  useStream={useClientStream}
                  getEntity={(data) => getClient(data, `${id}`)}
                  component={ManagementRateEditor}
                />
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
