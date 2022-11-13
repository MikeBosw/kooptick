import { Card, CardContent, CardHeader } from "@material-ui/core"
import React from "react"
import Gv from "../../grid/gv"
import Gh from "../../grid/gh"
import ContainedTextButton from "../../contained-text-button"
import { useRouter } from "next/router"
import { STRIPE_CUSTOMER_PORTAL_URL } from "../../../lib/kubscription/kubscription"
import { useGoToCheckout } from "../../kubscription/go-to-checkout"
import { useKubscription } from "../../../lib/data/kubscription-ops"
import { LoadingBar } from "../../loading/loading-bar"

export const SubscriptionView: React.FunctionComponent = () => {
  const router = useRouter()
  const goToStripe = () => {
    router.push(STRIPE_CUSTOMER_PORTAL_URL).finally()
  }
  const { goToCheckout, initiatingCheckout } = useGoToCheckout()
  const { data: kubscription } = useKubscription()
  if (!kubscription) {
    return <span />
  }
  const action = kubscription.tier_active ? goToStripe : goToCheckout
  return (
    <Card>
      <CardHeader title={"Subscription"} />
      <CardContent>
        <Gv spacious>
          <Gh>Here you can view, modify, or cancel your subscription.</Gh>
          <Gh>
            <ContainedTextButton onClick={action}>Manage Subscription</ContainedTextButton>
          </Gh>
          <LoadingBar loadingNextView={initiatingCheckout} />
        </Gv>
      </CardContent>
    </Card>
  )
}
