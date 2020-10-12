import Layout from "../../component/layout"
import React from "react"
import EntityView from "../../component/entity-view/entity-view"
import { useInvoiceStream } from "../../lib/data/invoice-ops"
import InvoiceCompositeRenderMeta from "../../component/entity-render/invoice-composite-render"
import { getInvoices } from "../../lib/ktg/ktg-invoice"
import { Grid } from "@material-ui/core"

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
            meta={InvoiceCompositeRenderMeta}
            create
          />
        </Grid>
      </Grid>
    </Layout>
  )
}

export default InvoicesPage
