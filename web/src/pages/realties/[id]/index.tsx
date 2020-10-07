import Layout from "../../../component/layout"
import React from "react"
import { useRouter } from "next/router"

const RealtyPage: React.FunctionComponent = () => {
  const router = useRouter()
  const { id } = router.query
  return (
    <Layout restricted={true}>
      lookin{"'"} for realty {id}
    </Layout>
  )
}

export default RealtyPage
