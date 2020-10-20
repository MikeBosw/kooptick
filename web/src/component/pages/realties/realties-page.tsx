import React from "react"
import Layout from "../../layout"
import { Grid } from "@material-ui/core"
import EntityView from "../../entity-view/entity-view"
import Realty from "../../../entity/realty"
import { KooptianRealties, useRealtyStream } from "../../../lib/data/realty-ops"
import { getRealties } from "../../../lib/ktg/ktg-realty"
import RealtyRenderMeta from "../../entity-render/realty-render"

const RealtiesPage: React.FunctionComponent = () => {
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
          <EntityView<Realty, KooptianRealties>
            useStream={useRealtyStream}
            getEntities={getRealties}
            fields={["name"]}
            meta={RealtyRenderMeta.create()}
          />
        </Grid>
      </Grid>
    </Layout>
  )
}

export default RealtiesPage
