import Layout from "../component/layout"
import React from "react"
import Gv from "../component/grid/gv"

const Privacy: React.FunctionComponent = () => (
  <Layout restricted={false}>
    <PrivacyElement />
  </Layout>
)

const PrivacyElement: React.FunctionComponent = () => {
  return <Gv>The privacy policy is being drafted.</Gv>
}

export default Privacy
