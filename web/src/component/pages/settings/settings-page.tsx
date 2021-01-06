import React from "react"
import Layout from "../../layout"
import { IntegrationAccountingView } from "../../integration/integration-accounting-view"

const SettingsPage: React.FunctionComponent = () => {
  return (
    <Layout restricted={true}>
      <IntegrationAccountingView firstTime={false} />
    </Layout>
  )
}

export default SettingsPage
