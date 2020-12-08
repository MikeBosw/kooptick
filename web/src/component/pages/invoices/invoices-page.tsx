import React from "react"
import Layout from "../../layout"
import EntityView from "../../entity-view/entity-view"
import { useInvoices } from "../../../lib/data/invoice-ops"
import { getInvoices } from "../../../lib/ktg/ktg-invoice"
import InvoiceCompositeRenderMeta from "../../entity-render/invoice-composite-render"
import Gv from "../../grid/gv"

const InvoicesPage: React.FunctionComponent = () => {
  return (
    <Layout restricted={true}>
      <Gv>
        <EntityView
          useStream={useInvoices}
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
