import Layout from "../../../component/layout"
import React from "react"
import { useRouter } from "next/router"

const ClientPage: React.FunctionComponent = () => {
  const router = useRouter()
  const { id } = router.query
  return (
    <Layout restricted={true}>
      lookin{"'"} for client {id}
    </Layout>
  )
}

export default ClientPage
