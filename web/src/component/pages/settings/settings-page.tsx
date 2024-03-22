import React from "react"
import Layout from "../../layout"
import { IntegrationAccountingView } from "../../integration/integration-accounting-view"
import { IntegrationVerifyView } from "../../integration/integration-verify-view"
import Gv from "../../grid/gv"
import BrandingView from "./branding-view"
import { SubscriptionView } from "./subscription-view"
import { IMPERSONATION_DEBUG_MODE } from "../../../lib/auth/auth-dev"
import DevToolsView from "./dev-tools-view"
import { HelpView } from "./help-view"
import I18nView from "./i18n-view"

const SettingsPage: React.FunctionComponent = () => {
  return (
    <Layout restricted={true}>
      <Gv spacious>
        <HelpView />
        {IMPERSONATION_DEBUG_MODE && <DevToolsView />}
        {IMPERSONATION_DEBUG_MODE && <span />}
        <SubscriptionView />
        <span />
        <BrandingView />
        {IMPERSONATION_DEBUG_MODE && <span />}
        {IMPERSONATION_DEBUG_MODE && <I18nView />}
        <span />
        <IntegrationAccountingView onboarding={false} />
        <span />
        <IntegrationVerifyView asSettings />
      </Gv>
    </Layout>
  )
}

export default SettingsPage
