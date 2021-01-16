import React from "react"
import Layout from "../../layout"
import { IntegrationAccountingView } from "../../integration/integration-accounting-view"
import { IntegrationVerifyView } from "../../integration/integration-verify-view"
import Gv from "../../grid/gv"
import BrandingView from "./branding-view"

const SettingsPage: React.FunctionComponent = () => {
  return (
    <Layout restricted={true}>
      <Gv spacious>
        <BrandingView />
        <span />
        <IntegrationAccountingView firstTime={false} />
        <span />
        <IntegrationVerifyView asSettings />
      </Gv>
    </Layout>
  )
}

export default SettingsPage
