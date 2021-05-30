import Layout from "../component/layout"
import React from "react"
import Gv from "../component/grid/gv"

const TermsOfService: React.FunctionComponent = () => (
  <Layout restricted={false}>
    <TermsOfServiceElement />
  </Layout>
)

const TermsOfServiceElement: React.FunctionComponent = () => {
  return <Gv>The terms of service are being drafted.</Gv>
}

export default TermsOfService
