import Layout from "../../component/layout"
import React from "react"
import WhenReady from "../../component/when-ready"
import { useRealtyStream } from "../../lib/data/realty-ops"

const BookingsPage: React.FunctionComponent = () => {
  const { error, loading } = useRealtyStream()
  return (
    <Layout restricted={true}>
      <WhenReady loading={loading} error={error} text={"Loading bookings..."}>
        <div>hi there</div>
      </WhenReady>
    </Layout>
  )
}

export default BookingsPage
