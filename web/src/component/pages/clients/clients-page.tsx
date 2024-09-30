import React, { useCallback } from "react"
import Layout from "../../layout"
import { Grid } from "@mui/material"
import EntityView from "../../entity-view/entity-view"
import Client from "../../../entity/client"
import { KooptianClients, useClientStream } from "../../../lib/data/client-ops"
import { getClients } from "../../../lib/ktg/ktg-client"
import ClientRenderMeta from "../../entity-render/client-render"
import ContainedTextButton from "../../contained-text-button"
import { useLoadingRouterWithLoadingKey } from "../../../lib/route/loading-router"

const ClientsPage: React.FunctionComponent = () => {
  const { goToRoute } = useLoadingRouterWithLoadingKey("from-clients-page-to-reports-page")
  const useStream = useCallback(() => useClientStream("include_disabled", "include_ignored"), [])
  return (
    <Layout restricted={true}>
      <Grid
        container
        direction={"column"}
        justifyContent={"center"}
        alignContent={"center"}
        alignItems={"center"}
        spacing={1}
      >
        <Grid item>
          <EntityView<Client, KooptianClients>
            useStream={useStream}
            getEntities={getClients}
            groupActions={
              <ContainedTextButton onClick={() => goToRoute("/reports/create", "on-click")}>
                Reports
              </ContainedTextButton>
            }
            fields={["firstName", "lastName", "email"]}
            meta={ClientRenderMeta.create()}
          />
        </Grid>
      </Grid>
    </Layout>
  )
}
export default ClientsPage
