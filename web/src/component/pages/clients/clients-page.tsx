import React from "react"
import Layout from "../../layout"
import { Grid } from "@material-ui/core"
import EntityView from "../../entity-view/entity-view"
import Client from "../../../entity/client"
import { KooptianClients, useClientStream } from "../../../lib/data/client-ops"
import { getClients } from "../../../lib/ktg/ktg-client"
import ClientRenderMeta from "../../entity-render/client-render"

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
            fields={["firstName", "lastName", "email"]}
            meta={ClientRenderMeta.create()}
          />
        </Grid>
      </Grid>
    </Layout>
  )
}
export default ClientsPage
