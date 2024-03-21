import React, { useEffect } from "react"
import Layout from "../../component/layout"
import { PricingTable } from "../../component/pricing-table"
import { useAuth } from "../../lib/auth/auth-context"
import { IMPERSONATION_DEBUG_MODE } from "../../lib/auth/auth-dev"
import { useAlerts } from "../../lib/alerts/alerts-context"
import { Onboarded } from "../../lib/onboard/onboarded"
import ContainedTextButton from "../../component/contained-text-button"
import Gh from "../../component/grid/gh"
import Gv from "../../component/grid/gv"
import { useLoadingRouterWithLoadingKey } from "../../lib/route/loading-router"

const PricingPage: React.FunctionComponent = () => {
  const { kooptian } = useAuth()
  const router = useLoadingRouterWithLoadingKey("pricing page to onboard page")
  const { alerter } = useAlerts()
  useEffect(() => {
    if (!kooptian) {
      return
    }
    if (IMPERSONATION_DEBUG_MODE) {
      alerter.mentionToAdmin("admin is viewing pricing page", "")
    } else {
      alerter.mentionToAdmin("viewing pricing page", "")
    }
  }, [kooptian])

  const isNoob = Onboarded.getHint() !== "onboarded"
  return (
    <Layout restricted redirectIfLoggedOut={"/pricing_guest"} noControls={isNoob}>
      <Gv>
        <PricingTable boop={isNoob ? "" : "Available Plans"} />
        <div style={{ height: "2em" }} />
        {isNoob && (
          <Gh>
            <ContainedTextButton onClick={() => router.goToRoute("/onboard/await", "on-click")}>
              Continue
            </ContainedTextButton>
          </Gh>
        )}
      </Gv>
    </Layout>
  )
}

export default PricingPage
