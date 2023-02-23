import { KubscriptionPlan } from "../../lib/data/transform/kubscription-transform"
import { useAlerts } from "../../lib/alerts/alerts-context"
import { useRouter } from "next/router"
import {
  useCheckoutSession,
  useKubscription,
  useKubscriptionPlans,
  useUpsertKubscriptionTier,
} from "../../lib/data/kubscription-ops"
import { useEffect, useState } from "react"
import { useLoadingOverlayEffect } from "../../lib/loading/loading-context"

export const useGoToCheckout = (planMaybe?: KubscriptionPlan | null) => {
  const { alerter } = useAlerts()
  const router = useRouter()
  const updateKubscriptionTier = useUpsertKubscriptionTier()
  const [initiatingCheckout, setInitiatingCheckout] = useState(false)
  const { data: plans } = useKubscriptionPlans()
  const { data: kubscription } = useKubscription()
  const { data: checkout, loading: checkoutLoading, error: checkoutError } = useCheckoutSession()
  useLoadingOverlayEffect("initiating checkout", { initiatingCheckout })
  const plan = planMaybe || (plans && kubscription && plans[kubscription.tier_preferred])
  useEffect(() => {
    if (checkoutLoading || checkoutError || !plan) {
      return
    }
    if (!initiatingCheckout) {
      return
    }
    if (!checkout) {
      const timer = setTimeout(() => {
        alerter.tellKooptian(
          "This is taking longer than it should.\n Please try again, or contact help@kooptick.com"
        )
        const adminMsg = "Stripe checkout session taking more than 10 seconds to be created"
        alerter.alertAdmin(adminMsg, adminMsg)
        setInitiatingCheckout(false)
      }, 10000)
      return () => clearTimeout(timer)
    }
    router.push(checkout.checkout_url).finally()
  }, [checkout, checkoutLoading, checkoutError, initiatingCheckout, plan])

  const goToCheckout = () => {
    if (!plan) {
      return
    }
    setInitiatingCheckout(true)
    updateKubscriptionTier(plan.id).catch((e) => {
      alerter.tellKooptian("An error occurred. Please try again or contact help@kooptick.com.")
      const adminMsg = "error updating preferred Kubscription tier"
      alerter.alertAdmin(adminMsg, adminMsg, e)
      setInitiatingCheckout(false)
    })
  }
  return { goToCheckout, initiatingCheckout }
}
