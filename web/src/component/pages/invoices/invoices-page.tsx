import React from "react"
import Layout from "../../layout"
import { Grid } from "@material-ui/core"
import EntityView from "../../entity-view/entity-view"
import { useInvoiceStream } from "../../../lib/data/invoice-ops"
import { getInvoices } from "../../../lib/ktg/ktg-invoice"
import InvoiceCompositeRenderMeta from "../../entity-render/invoice-composite-render"

const InvoicesPage: React.FunctionComponent = () => {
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
          <EntityView
            useStream={useInvoiceStream}
            getEntities={getInvoices}
            fields={["name", "client"]}
            meta={InvoiceCompositeRenderMeta.create()}
            create
          />
        </Grid>
      </Grid>
    </Layout>
  )
}
export default InvoicesPage
