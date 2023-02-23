import React from "react"
import Layout from "../../layout"
import { Grid } from "@mui/material"
import RealtiesView from "../../realties/realties-view"

const RealtiesPage: React.FunctionComponent = () => {
  return (
    <Layout restricted={true}>
      <Grid
        container
        direction={"column"}
        justifyContent={"center"}
        alignContent={"center"}
        alignItems={"center"}
        spacing={1}
        className={"hello_me_a_class"}
      >
        <Grid item>
          <RealtiesView />
        </Grid>
      </Grid>
    </Layout>
  )
}

export default RealtiesPage
