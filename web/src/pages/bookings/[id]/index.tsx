import Layout from "../../../component/layout"
import React from "react"
import { useRouter } from "next/router"

const BookingPage: React.FunctionComponent = () => {
  const router = useRouter()
  const { id } = router.query
  return (
    <Layout restricted={true}>
      lookin{"'"} for booking {id}
    </Layout>
  )
}

export default BookingPage
