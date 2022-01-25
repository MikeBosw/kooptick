import Layout from "../../component/layout"
import React from "react"
import { useRealtyStream } from "../../lib/data/realty-ops"
import { useLoadingEffect } from "../../lib/loading/loading-context"

const BookingsPage: React.FunctionComponent = () => {
  const { loading } = useRealtyStream("NOT_FOR_INVOICES")
  useLoadingEffect("bookings-page", { loadingRealtyStream: loading })
  return (
    <Layout restricted={true}>
      <div>hi there</div>
    </Layout>
  )
}

export default BookingsPage
