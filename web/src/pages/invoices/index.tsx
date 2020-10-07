import Layout from "../../component/layout"
import React from "react"
import { Grid } from "@material-ui/core"

const InvoicesPage: React.FunctionComponent = () => {
  return (
    <Layout restricted={true}>
      <Grid container direction={"row"} alignItems={"stretch"} alignContent={"stretch"}>
        <div style={{ backgroundColor: "pink" }}>hello</div>
      </Grid>
    </Layout>
  )
}

export default InvoicesPage
