import Layout from "../../../component/layout"
import React from "react"
import { useRouter } from "next/router"

const InvoicePage: React.FunctionComponent = () => {
  const router = useRouter()
  const { id } = router.query
  return (
    <Layout restricted={true}>
      lookin{"'"} for invoice {id}
    </Layout>
  )
}

export default InvoicePage
