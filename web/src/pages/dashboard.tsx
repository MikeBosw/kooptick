import Layout from "../component/layout"
import React from "react"
import WhenReady from "../component/when-ready"
import { useClientStream } from "../lib/data/data-ops"

const DashboardPage: React.FunctionComponent = () => {
  const { data, error, loading } = useClientStream()
  return (
    <Layout restricted={true}>
      <WhenReady loading={loading} error={error}>
        hi there, adult Kooptian
      </WhenReady>
    </Layout>
  )
}

export default DashboardPage
