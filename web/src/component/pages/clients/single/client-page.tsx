import React from "react"
import { useRouter } from "next/router"
import Layout from "../../../layout"
import EntityViewSingle from "../../../entity-view/entity-view-single"
import ClientRenderMeta from "../../../entity-render/client-render"
import { getClients } from "../../../../lib/ktg/ktg-client"
import { useClientStream } from "../../../../lib/data/client-ops"
import { Card, CardContent, CardHeader, Typography } from "@material-ui/core"

import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"
import Gv from "../../../grid/gv"
import EntityView from "../../../entity-view/entity-view"
import RealtyCompositeRenderMeta from "../../../entity-render/realty-render"
import { getRealties, getRealty } from "../../../../lib/ktg/ktg-realty"
import { useRealtyStream } from "../../../../lib/data/realty-ops"
import Gh from "../../../grid/gh"

const useStyles = makeStyles((theme: Theme) => ({
  clientInfoContainer: {
    width: "60vw",
  },
  realtyTable: {
    height: "14vh",
  },
}))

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

              <span style={{ display: "none" }}>TD: client-specific invoice settings</span>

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
