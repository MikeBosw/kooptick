import React from "react"
import Layout from "../../layout"
import { IntegrationAccountingView } from "../../integration/integration-accounting-view"
import { IntegrationVerifyView } from "../../integration/integration-verify-view"
import Gv from "../../grid/gv"

const SettingsPage: React.FunctionComponent = () => {
  return (
    <Layout restricted={true}>
      <Gv spacious>
        <IntegrationAccountingView firstTime={false} />
        <span />
        <IntegrationVerifyView asSettings />
      </Gv>
    </Layout>
  )
}

export default SettingsPage
