import Layout from "../../component/layout"
import React from "react"
import { Grid } from "@material-ui/core"
import Realty, { RealtyMeta } from "../../entity/realty"
import EntityView from "../../component/entity-view/entity-view"
import { getRealties } from "../../lib/ktg/ktg-realty"
import { KooptianRealties, useRealtyStream } from "../../lib/data/realty-ops"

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
      >
        <Grid item>
          <EntityView<Realty, KooptianRealties>
            useStream={useRealtyStream}
            getEntities={getRealties}
            fields={["name"]}
            meta={RealtyMeta}
          />
        </Grid>
      </Grid>
    </Layout>
  )
}

export default RealtiesPage
