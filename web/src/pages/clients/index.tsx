import Layout from "../../component/layout"
import React from "react"
import { Grid } from "@material-ui/core"
import EntityView from "../../component/entity-view/entity-view"
import { getClients } from "../../lib/ktg/ktg-client"
import Client from "../../entity/client"
import { KooptianClients, useClientStream } from "../../lib/data/client-ops"
import ClientRenderMeta from "../../component/entity-render/client-render"

const ClientsPage: React.FunctionComponent = () => {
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
          <EntityView<Client, KooptianClients>
            useStream={useClientStream}
            getEntities={getClients}
            fields={["firstName", "lastName"]}
            meta={ClientRenderMeta}
          />
        </Grid>
      </Grid>
    </Layout>
  )
}

export default ClientsPage
