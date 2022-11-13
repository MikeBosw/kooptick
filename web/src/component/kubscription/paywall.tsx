import { makeStyles } from "@material-ui/core/styles"
import {
  Collapse,
  Divider,
  Fade,
  FormControlLabel,
  FormHelperText,
  LinearProgress,
  Radio,
  RadioGroup,
  Theme,
  Typography,
} from "@material-ui/core"
import React, { MouseEventHandler, useEffect, useState } from "react"
import Gv from "../grid/gv"
import { TransitionProps } from "@material-ui/core/transitions"
import Slide from "@material-ui/core/Slide"
import Dialog from "@material-ui/core/Dialog"
import DialogTitle from "@material-ui/core/DialogTitle"
import Gh from "../grid/gh"
import DialogContent from "@material-ui/core/DialogContent"
import DialogContentText from "@material-ui/core/DialogContentText"
import ContainedTextButton from "../contained-text-button"
import {
  useCheckoutSession,
  useKubscription,
  useKubscriptionPlans,
  useUpsertKubscriptionTier,
} from "../../lib/data/kubscription-ops"
import { useRealtyCount } from "../../lib/data/realty-ops"
import { toSentenceCase } from "../../lib/text/text"
import { KubscriptionPlan, KubscriptionTier } from "../../lib/data/transform/kubscription-transform"
import moment from "moment"
import { useAlerts } from "../../lib/alerts/alerts-context"
import { useRouter } from "next/router"
import { useKooptianPrefs, useUpdateKooptianPrefs } from "../../lib/data/kooptian-ops"
import { STRIPE_CUSTOMER_PORTAL_URL } from "../../lib/kubscription/kubscription"

const useStyles = makeStyles((theme: Theme) => ({
  checkoutFrame: {
    width: "33em",
    height: "33em",
  },
  priceEstimate: {
    color: theme.palette.primary.main,
    fontWeight: "bold",
  },
  priceEstimateWorse: {
    color: theme.palette.secondary.main,
    fontWeight: "bold",
  },
  fixedSizeButton: {},
  note: {
    color: theme.palette.text.secondary,
  },
  divider: {
    height: "4px",
  },
}))

type Situation =
  | "noDecisionYet"
  | "justAfterPlanSelection"
  | "touring"
  | "mustSubscribe"
  | "inGoodStanding"
  | "subscriptionLapsed"

type ComponentWithSituation = React.FunctionComponent<{
  situation: Situation
  setSituation: (s: Situation) => void
  planJustSelected?: KubscriptionPlan
  setPlanJustSelected: (s: KubscriptionPlan) => void
}>

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children?: React.ReactElement },
  ref: React.Ref<unknown>
) {
  return <Slide direction="left" ref={ref} {...props} />
})

type ButtonSpec = {
  readonly title: string
  readonly action: MouseEventHandler
  readonly enabled?: boolean
  readonly color?: "primary" | "secondary"
}

const Insist: React.FunctionComponent<{
  open: boolean
  title: string
}> = ({ title, children, open }) => {
  return (
    <div>
      <Dialog
        open={open}
        TransitionComponent={Transition}
        style={{ maxHeight: "calc(100vh - 50px)" }}
        keepMounted
      >
        <DialogTitle>
          <Gh left>
            <div style={{ paddingBottom: "8px" }}>{title}</div>
          </Gh>
        </DialogTitle>
        <DialogContent>
          {(Array.isArray(children) ? children : [children]).map((c, i) => {
            if (typeof c === "string") {
              return <DialogContentText key={i}>{c}</DialogContentText>
            } else {
              return <span key={i}>{c}</span>
            }
          })}
        </DialogContent>
      </Dialog>
    </div>
  )
}

const description = (selection: KubscriptionPlan | "explore"): string => {
  if (selection === "explore") {
    return "Explore the application today and decide tomorrow"
  }
  return (
    `${toSentenceCase(selection.id)} Plan: ` +
    `$${selection.flat_rate_cents / 100} for up to ` +
    `${selection.realties_included} properties, then ` +
    `$${selection.cents_per_additional / 100} per additional`
  )
}

const computeEstimateCents = (
  plan: KubscriptionPlan | undefined,
  realties: number | undefined
): number => {
  if (plan === undefined || realties === undefined) {
    return 10000
  }
  const flatFeeCents = plan.flat_rate_cents
  const perRealtyCents = plan.cents_per_additional
  const included = plan.realties_included
  const surplus = Math.max(realties - included, 0)
  return flatFeeCents + surplus * perRealtyCents
}

const getXDaysFromNow = (days: moment.DurationInputArg1) =>
  moment().add(days, "days").toDate().toLocaleDateString()

const NoDecisionYet: ComponentWithSituation = ({
  setSituation,
  setPlanJustSelected,
  planJustSelected,
}) => {
  const classes = useStyles()
  const {
    loading: loadingKubscription,
    data: kubscription,
    error: kubscriptionError,
  } = useKubscription()
  const { data: plans } = useKubscriptionPlans()
  const { loading: loadingRealtyCount, data: realtyCount } = useRealtyCount()

  const [preference, setPreference] = useState<KubscriptionTier>()
  const [showTip1, setShowTip1] = useState(false)
  const [showTip2, setShowTip2] = useState(false)
  useEffect(() => {
    if (loadingRealtyCount) {
      return
    }
    if (!planJustSelected) {
      return
    }
    setPreference(planJustSelected.id)
    setShowTip1(true)
  }, [loadingRealtyCount, showTip1])

  useEffect(() => {
    if (loadingRealtyCount) {
      return
    }
    if (!showTip1) {
      return
    }
    const timer = setTimeout(() => setShowTip2(true), 3500)
    return () => clearTimeout(timer)
  }, [loadingRealtyCount, showTip1, showTip2])

  const open = !loadingKubscription && !kubscription?.tier_active && !kubscriptionError
  const tipPlan = plans === undefined || preference === undefined ? undefined : plans[preference]
  const tipEstimate = computeEstimateCents(tipPlan, realtyCount) / 100
  const estimateStarter = computeEstimateCents(plans && plans["starter"], realtyCount)
  const estimatePro = computeEstimateCents(plans && plans["pro"], realtyCount)
  const costEffectiveTier: KubscriptionTier = estimateStarter > estimatePro ? "pro" : "starter"
  const ok: ButtonSpec = {
    title: "Next",
    action: () => setSituation("justAfterPlanSelection"),
    enabled: !!preference,
  }
  return (
    <Insist open={open} title={"Kooptick: Free 14-Day Trial"}>
      <Gv spacious>
        <Typography>Select each plan to see which one would be the more cost-effective.</Typography>
        <span>
          <Typography className={classes.note}>Free to try out. Cancel anytime.</Typography>
        </span>
        <div>
          <RadioGroup>
            {(["starter", "pro"] as ReadonlyArray<KubscriptionTier>).map((p) => (
              <FormControlLabel
                key={p}
                control={
                  <Radio
                    onClick={() => {
                      setPreference(p)
                      plans && setPlanJustSelected(plans[p])
                      setShowTip1(true)
                    }}
                    checked={preference === p}
                    color={p === costEffectiveTier ? "primary" : "secondary"}
                  />
                }
                label={!!plans && description(plans[p])}
              />
            ))}
            <Collapse in={false}>
              <FormControlLabel
                control={<Radio checked={false} />}
                label={"Starter Plan: $999 for up to 200 properties, then $10 per additional"}
              />
            </Collapse>
          </RadioGroup>
        </div>
        <Gv>
          <Fade in={true}>
            {preference === undefined ? (
              <Typography>Includes unlimited invoices and bookings.</Typography>
            ) : (
              <Typography>
                {`With ${realtyCount} active properties, you'd pay `}
                <span
                  className={
                    preference === costEffectiveTier
                      ? classes.priceEstimate
                      : classes.priceEstimateWorse
                  }
                >{`$${tipEstimate}`}</span>
                {" a month starting "}
                <span>{getXDaysFromNow(14)}.</span>
              </Typography>
            )}
          </Fade>
          <Fade in={showTip2} timeout={2000}>
            <FormHelperText>
              There is no cancellation fee and you can always change or cancel your plan.
            </FormHelperText>
          </Fade>
        </Gv>
        <div style={{ margin: "0.2em" }}>
          <Gh>
            <ContainedTextButton
              color={ok.color || "primary"}
              onClick={ok.action}
              key={ok.title}
              disabled={ok.enabled !== undefined && !ok.enabled}
            >
              {ok.title}
            </ContainedTextButton>
          </Gh>
        </div>
      </Gv>
    </Insist>
  )
}

const useGoToCheckout = (plan: KubscriptionPlan | undefined) => {
  const { alerter } = useAlerts()
  const router = useRouter()
  const updateKubscriptionTier = useUpsertKubscriptionTier()
  const [initiatingCheckout, setInitiatingCheckout] = useState(false)
  const { data: checkout, loading: checkoutLoading, error: checkoutError } = useCheckoutSession()
  useEffect(() => {
    if (checkoutLoading || checkoutError) {
      return
    }
    if (!initiatingCheckout) {
      return
    }
    if (!checkout) {
      const timer = setTimeout(() => {
        alerter.tellKooptian(
          "This is taking longer than it should.\n Please try again, or email: help@kooptick.com"
        )
        const adminMsg = "Stripe checkout session taking more than 10 seconds to be created"
        alerter.tellAdmin(adminMsg, adminMsg)
        setInitiatingCheckout(false)
      }, 10000)
      return () => clearTimeout(timer)
    }
    router.push(checkout.checkout_url).finally()
  }, [checkout, checkoutLoading, checkoutError, initiatingCheckout])

  const goToCheckout = () => {
    if (!plan) {
      return
    }
    setInitiatingCheckout(true)
    updateKubscriptionTier(plan.id).catch((e) => {
      alerter.tellKooptian("An error occurred. Please try again or contact support@kooptick.com.")
      const adminMsg = "error updating preferred Kubscription tier"
      alerter.tellAdmin(adminMsg, adminMsg, e)
      setInitiatingCheckout(false)
    })
  }
  return { goToCheckout, initiatingCheckout }
}

const LoadingBar: React.FunctionComponent<{ loadingNextView: boolean }> = ({ loadingNextView }) => {
  const classes = useStyles()
  return (
    <div style={{ height: "0.25em" }}>
      {loadingNextView ? (
        <LinearProgress variant={"indeterminate"} value={100} />
      ) : (
        <Divider className={classes.divider} />
      )}
    </div>
  )
}

const JustBeforeCheckout: ComponentWithSituation = ({
  situation,
  setSituation,
  planJustSelected: plan,
}) => {
  const classes = useStyles()
  const updateKubscriptionTier = useUpsertKubscriptionTier()
  const {
    data: kubscription,
    loading: kubscriptionLoading,
    error: kubscriptionError,
  } = useKubscription()
  const { goToCheckout, initiatingCheckout } = useGoToCheckout(plan)
  const { data: prefs } = useKooptianPrefs()
  const updatePrefs = useUpdateKooptianPrefs()
  const { alerter } = useAlerts()
  const [preference, setPreference] = useState<"now" | "change" | "tour">("now")
  const [initiatingTour, setInitiatingTour] = useState(false)
  useEffect(() => {
    if (kubscriptionLoading || kubscriptionError || !prefs) {
      return
    }
    if (!initiatingTour || !prefs.subscription?.takeTheTour || !kubscription) {
      return
    }
    setSituation("touring")
  }, [
    prefs,
    prefs?.subscription?.takeTheTour,
    kubscription,
    kubscriptionLoading,
    kubscriptionError,
    initiatingTour,
  ])
  if (!plan || !prefs) {
    return <span />
  }
  const goToTour = () => {
    setInitiatingTour(true)
    const execute = async () => {
      await updatePrefs({ ...prefs, subscription: { takeTheTour: true } })
      await updateKubscriptionTier(plan.id)
    }
    execute().catch((e) => {
      alerter.tellKooptian(
        "An error occurred. Please try again.\nFor help, contact help@kooptick.com."
      )
      const adminMsg = "error updating preferred Kubscription tier"
      alerter.tellAdmin(adminMsg, adminMsg, e)
      setInitiatingTour(false)
    })
  }
  const notTooLateForTour =
    situation !== "mustSubscribe" ||
    (!!kubscription && moment().isBefore(moment(kubscription.when_created).add(1, "day")))
  const loadingNextView = initiatingTour || initiatingCheckout
  return (
    <Insist open title={`Kooptick: the ${plan.name}`}>
      <Gv spacious>
        <Typography>Would you like to activate your trial period?</Typography>
        <RadioGroup>
          <FormControlLabel
            control={
              <Radio
                disabled={initiatingTour || initiatingCheckout}
                onClick={() => {
                  setPreference("now")
                }}
                checked={preference === "now"}
                color={"primary"}
              />
            }
            label={"Yes, I'd like full access now. Free for 14 days."}
          />
          {notTooLateForTour && (
            <FormControlLabel
              control={
                <Radio
                  disabled={initiatingTour || initiatingCheckout}
                  onClick={() => {
                    setPreference("tour")
                  }}
                  checked={preference === "tour"}
                  color={"primary"}
                />
              }
              label={"I'd like to see some of the features first."}
            />
          )}
          <FormControlLabel
            control={
              <Radio
                disabled={initiatingTour || initiatingCheckout}
                onClick={() => {
                  setPreference("change")
                }}
                checked={preference === "change"}
              />
            }
            label={"No, I want to change my plan."}
          />
        </RadioGroup>
        <LoadingBar loadingNextView={loadingNextView} />
        <FormHelperText>
          Cancel, upgrade, or downgrade anytime. First payment on {getXDaysFromNow(14)} if not
          cancelled.
        </FormHelperText>
        <div style={{ margin: "0.33em" }}>
          <Gh>
            <ContainedTextButton
              className={classes.fixedSizeButton}
              disabled={initiatingTour || initiatingCheckout}
              color={"primary"}
              onClick={() => {
                if (preference === "now") {
                  goToCheckout()
                } else if (preference === "tour") {
                  goToTour()
                } else if (preference === "change") {
                  setSituation("noDecisionYet")
                }
              }}
            >
              <span>
                {preference === "change" ? "Back" : preference === "now" ? "Next" : "Next"}
              </span>
            </ContainedTextButton>
          </Gh>
        </div>
      </Gv>
    </Insist>
  )
}

export const SubscriptionLapsed: ComponentWithSituation = ({ planJustSelected }) => {
  const { goToCheckout, initiatingCheckout } = useGoToCheckout(planJustSelected)
  const router = useRouter()
  const goToStripe = () => {
    router.push(STRIPE_CUSTOMER_PORTAL_URL).finally()
  }
  return (
    <Insist open title={"Payment Required"}>
      <Gv spacious>
        <Typography>It looks like your subscription has expired.</Typography>
        <Typography>You may need to update your payment method.</Typography>
        <LoadingBar loadingNextView={initiatingCheckout} />
        <div style={{ margin: "0.33em" }}>
          <Gv>
            <Gh>
              <ContainedTextButton color={"secondary"} onClick={goToStripe}>
                Update Old Subscription
              </ContainedTextButton>
            </Gh>
            <Gh>
              <ContainedTextButton onClick={goToCheckout}>
                Create New Subscription
              </ContainedTextButton>
            </Gh>
          </Gv>
        </div>
      </Gv>
    </Insist>
  )
}

export const NoPaywall: ComponentWithSituation = () => <span />

export const MustSubscribe: ComponentWithSituation = (props) => <JustBeforeCheckout {...props} />

const components: { [k in Situation]: ComponentWithSituation } = {
  noDecisionYet: NoDecisionYet,
  justAfterPlanSelection: JustBeforeCheckout,
  inGoodStanding: NoPaywall,
  mustSubscribe: MustSubscribe,
  touring: NoPaywall,
  subscriptionLapsed: SubscriptionLapsed,
}

const PaywallHydrated: React.FunctionComponent<{
  initialSituation: Situation | undefined
  initialPlanSelected: KubscriptionPlan | undefined
}> = ({ initialSituation, initialPlanSelected }) => {
  const [situation, setSituation] = useState<Situation | undefined>(initialSituation)
  const [planJustSelected, setPlanJustSelected] = useState(initialPlanSelected)
  if (!situation) {
    return <span />
  }
  const Component = components[situation]

  return <Component {...{ situation, setSituation, planJustSelected, setPlanJustSelected }} />
}

export const Paywall: React.FunctionComponent = () => {
  const kubscriptionMaybe = useKubscription()
  const { data: kubscription } = kubscriptionMaybe
  const { data: plans } = useKubscriptionPlans()
  const { data: prefs } = useKooptianPrefs()

  let initialSituation: Situation
  let initialPlanSelected: KubscriptionPlan | undefined
  if (kubscriptionMaybe.loading || kubscriptionMaybe.error || !plans || !prefs) {
    return <span />
  } else if (!kubscription) {
    initialSituation = "noDecisionYet"
  } else {
    initialPlanSelected = plans[kubscription.tier_preferred]
    if (!kubscription.tier_active) {
      if (prefs.subscription?.takeTheTour) {
        if (moment().isBefore(moment(kubscription.when_created).add(1, "day"))) {
          initialSituation = "touring"
        } else {
          initialSituation = "mustSubscribe"
        }
      } else if (kubscription.tier_last_activated !== null) {
        // no subscription is currently active, yet they had an active one once upon a time.
        // this either means their subscription lapsed or that they cancelled their subscription.
        if (kubscription.cancelled_by_kooptian) {
          // if they cancelled themselves, it's as though they're starting over from scratch
          initialSituation = "noDecisionYet"
        } else {
          // otherwise, they need to update their payment method (I think --- need to test)
          initialSituation = "subscriptionLapsed"
        }
      } else {
        // they have not tried to take the tour, nor have they ever activated a subscription, yet
        // they have specified which tier they prefer. they're trying to begin a subscription.
        initialSituation = "mustSubscribe"
      }
    } else {
      initialSituation = "inGoodStanding"
    }
  }

  return <PaywallHydrated {...{ initialSituation, initialPlanSelected }} />
}
