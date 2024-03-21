import React from "react"
import Layout from "../../layout"
import { IntegrationAccountingView } from "../../integration/integration-accounting-view"
import { IntegrationVerifyView } from "../../integration/integration-verify-view"
import Gv from "../../grid/gv"
import BrandingView from "./branding-view"
import { SubscriptionView } from "./subscription-view"
import { AUTH0_BYPASS, IMPERSONATION_DEBUG_MODE } from "../../../lib/auth/auth-dev"
import DevToolsView from "./dev-tools-view"
import { Env } from "../../../lib/env/env"
import { HelpView } from "./help-view"

const SettingsPage: React.FunctionComponent = () => {
  return (
    <Layout restricted={true}>
      <Gv spacious>
        <HelpView />
        {AUTH0_BYPASS && !Env.demo && !IMPERSONATION_DEBUG_MODE && <DevToolsView />}
        {AUTH0_BYPASS && !Env.demo && !IMPERSONATION_DEBUG_MODE && <span />}
        <SubscriptionView />
        <span />
        <BrandingView />
        <span />
        <IntegrationAccountingView onboarding={false} />
        <span />
        <IntegrationVerifyView asSettings />
      </Gv>
    </Layout>
  )
}

export default SettingsPage
