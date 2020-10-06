import Layout from "../component/layout"
import React, { useEffect } from "react"
import WhenReady from "../component/when-ready"
import { KooptianClients, useClientStream } from "../lib/data/data-ops"

const DashboardPage: React.FunctionComponent = () => {
  const { data, error, loading } = useClientStream()
  useEffect(() => {
    if (error || loading) {
      return
    }
    if (process.browser) {
      (window as { data?: KooptianClients }).data = data
    }
  }, [data, error, loading])
  return (
    <Layout restricted={true}>
      <WhenReady loading={loading} error={error}>
        hi there, adult Kooptian
      </WhenReady>
    </Layout>
  )
}

export default DashboardPage
