import React, { useEffect } from "react"
import Layout from "../../component/layout"
import { PricingTable } from "../../component/pricing-table"
import { useAuth } from "../../lib/auth/auth-context"
import { AUTH0_BYPASS } from "../../lib/auth/auth-dev"
import { useAlerts } from "../../lib/alerts/alerts-context"

const PricingPage: React.FunctionComponent = () => {
  const { kooptian } = useAuth()
  const { alerter } = useAlerts()
  useEffect(() => {
    if (!kooptian) {
      return
    }
    if (AUTH0_BYPASS) {
      alerter.mentionToAdmin("admin is viewing pricing page", "")
    } else {
      alerter.mentionToAdmin("viewing pricing page", "")
    }
  }, [kooptian])

  return (
    <Layout restricted redirectIfLoggedOut={"/pricing_guest"}>
      <PricingTable boop={"Pricing Options"} />
    </Layout>
  )
}

export default PricingPage
