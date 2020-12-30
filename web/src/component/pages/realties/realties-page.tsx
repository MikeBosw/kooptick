import React from "react"
import Layout from "../../layout"
import { Grid } from "@material-ui/core"
import EntityView from "../../entity-view/entity-view"
import { KooptianRealties, useRealtyStream } from "../../../lib/data/realty-ops"
import { getRealties } from "../../../lib/ktg/ktg-realty"
import RealtyCompositeRenderMeta from "../../entity-render/realty-render"
import RealtyComposite from "../../../entity/realty-composite"

const RealtiesPage: React.FunctionComponent = () => {
  const meta = RealtyCompositeRenderMeta.builder()
    .withRender("client", (client) => {
      if (!client) {
        return <b>Unspecified [TD: dropdown!]</b>
      }
      return `${client.firstName} ${client.lastName}`
    })
    .build()
  return (
    <Layout restricted={true}>
      <Grid
        container
        direction={"column"}
        justify={"center"}
        alignContent={"center"}
        alignItems={"center"}
        spacing={1}
        className={"hello_me_a_class"}
      >
        <Grid item>
          <EntityView<RealtyComposite, KooptianRealties>
            useStream={useRealtyStream}
            getEntities={getRealties}
            fields={["name", "client"]}
            meta={meta}
          />
        </Grid>
      </Grid>
    </Layout>
  )
}

export default RealtiesPage
