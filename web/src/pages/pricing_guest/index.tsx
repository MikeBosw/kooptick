import React, { useEffect } from "react"
import Layout from "../../component/layout"
import { PricingTable } from "../../component/pricing-table"
import { SignInUpLink } from "../../component/sign-in-up-out-link"
import Gh from "../../component/grid/gh"
import Gv from "../../component/grid/gv"
import { useAuth } from "../../lib/auth/auth-context"
import { useLoadingRouterWithLoadingKey } from "../../lib/route/loading-router"

const PricingGuestPage: React.FunctionComponent = () => {
  const { kooptian } = useAuth()
  const router = useLoadingRouterWithLoadingKey("logged-out pricing guest page to logged-in")
  useEffect(() => {
    if (kooptian) {
      router.goToRoute("/pricing", "non-click")
    }
  })
  return (
    <Layout restricted={false}>
      <Gv>
        <div style={{ height: "2em" }} />
        <PricingTable boop={"Subscription Tiers"} />
        <div style={{ height: "2em" }} />
        <Gh>
          <SignInUpLink in />
          or
          <SignInUpLink up />
          to continue.
        </Gh>
        <div style={{ height: "2em" }} />
      </Gv>
    </Layout>
  )
}

export default PricingGuestPage
