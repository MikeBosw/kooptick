import Layout from "../../component/layout"
import React from "react"
import WhenReady from "../../component/when-ready"
import { useClientStream } from "../../lib/data/realty-ops"
import { EntityTable } from "../../component/entity-view/entity-view"

const InvoicesPage: React.FunctionComponent = () => {
  const { error, loading } = useClientStream()
  return (
    <Layout restricted={true}>
      <WhenReady loading={loading} error={error} text={"Loading properties..."}>
        <div>
          hi there
          <EntityTable />
        </div>
      </WhenReady>
    </Layout>
  )
}

export default InvoicesPage
