import Layout from "../../component/layout"
import React from "react"
import { useLoadingEffect } from "../../lib/loading/loading-context"
import { useFreshBookingStream } from "../../lib/data/booking-ops"

const BookingsPage: React.FunctionComponent = () => {
  const { loading } = useFreshBookingStream()
  useLoadingEffect("bookings-page", { loadingRealtyStream: loading })
  return (
    <Layout restricted={true}>
      <div>hi there</div>
    </Layout>
  )
}

export default BookingsPage
