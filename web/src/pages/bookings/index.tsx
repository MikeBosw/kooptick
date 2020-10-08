import Layout from "../../component/layout"
import React from "react"
import WhenReady from "../../component/when-ready"
import { useClientStream } from "../../lib/data/realty-ops"

const BookingsPage: React.FunctionComponent = () => {
  const { error, loading } = useClientStream()
  return (
    <Layout restricted={true}>
      <WhenReady loading={loading} error={error} text={"Loading bookings..."}>
        <div>hi there</div>
      </WhenReady>
    </Layout>
  )
}

export default BookingsPage
