import React from "react"
import Layout from "../../component/layout"
import IntegrationView from "../../component/integration/integration-view"

const OnboardSubPage: React.FunctionComponent = () => {
  return (
    <Layout restricted={true} center={true}>
      <IntegrationView />
    </Layout>
  )
}

export default OnboardSubPage
