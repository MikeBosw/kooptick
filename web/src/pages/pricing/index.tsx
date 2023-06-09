import React from "react"
import Layout from "../../component/layout"
import { PricingTable } from "../../component/pricing-table"

const PricingPage: React.FunctionComponent = () => {
  return (
    <Layout restricted redirectIfLoggedOut={"/pricing_guest"}>
      <PricingTable boop={"Pricing Options"} />
    </Layout>
  )
}

export default PricingPage
