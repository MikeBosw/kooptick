import React from "react"
import Layout from "../../layout"
import EntityView from "../../entity-view/entity-view"
import { useInvoiceStream } from "../../../lib/data/invoice-ops"
import { getInvoices } from "../../../lib/ktg/ktg-invoice"
import InvoiceCompositeRenderMeta from "../../entity-render/invoice-composite-render"
import Gv from "../../grid/gv"

const InvoicesPage: React.FunctionComponent = () => {
  return (
    <Layout restricted={true}>
      <Gv>
        <EntityView
          useStream={useInvoiceStream}
          getEntities={getInvoices}
          fields={["name", "client"]}
          meta={InvoiceCompositeRenderMeta.create()}
          create
        />
      </Gv>
    </Layout>
  )
}
export default InvoicesPage
