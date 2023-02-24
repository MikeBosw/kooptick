import makeStyles from "@mui/styles/makeStyles"
import {
  Collapse,
  Fade,
  FormControlLabel,
  FormHelperText,
  Radio,
  RadioGroup,
  Theme,
  Typography,
} from "@mui/material"
import React, { MouseEventHandler, useEffect, useState } from "react"
import Gv from "../grid/gv"
import { TransitionProps } from "@mui/material/transitions"
import Slide from "@mui/material/Slide"
import Dialog from "@mui/material/Dialog"
import DialogTitle from "@mui/material/DialogTitle"
import Gh from "../grid/gh"
import DialogContent from "@mui/material/DialogContent"
import DialogContentText from "@mui/material/DialogContentText"
import ContainedTextButton from "../contained-text-button"
import {
  useKubscription,
  useKubscriptionPlans,
  useUpsertKubscriptionTier,
} from "../../lib/data/kubscription-ops"
import { useRealtyCount } from "../../lib/data/realty-ops"
import { toSentenceCase } from "../../lib/text/text"
import {
  KubscriptionPlan,
  KubscriptionPlans,
  KubscriptionTier,
} from "../../lib/data/transform/kubscription-transform"
import moment from "moment"
import { useAlerts } from "../../lib/alerts/alerts-context"
import { useKooptianPrefs, useUpdateKooptianPrefs } from "../../lib/data/kooptian-ops"
import { isWithinTourPeriod } from "../../lib/kubscription/kubscription"
import { useGoToCheckout } from "./go-to-checkout"
import { LoadingBar } from "../loading/loading-bar"
import { useRouter } from "next/router"
import { useAuth } from "../../lib/auth/auth-context"
import { useInvoices, useInvoiceViewCount } from "../../lib/data/invoice-ops"
import { useRouteHash } from "../../lib/route/route"
import { KooptianSubscription } from "../../generated/graphql"
import { KooptianPrefs } from "../../entity/kooptian-prefs"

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
}))

type Situation =
  | "noDecisionYet"
  | "justAfterPlanSelection"
  | "touring"
  | "mustSubscribe"
  | "inGoodStanding"
  | "subscriptionLapsed"
  | "allegedSuccess"

type ComponentWithSituation = React.FunctionComponent<{
  situation: Situation
  setSituation: (s: Situation) => void
  planJustSelected?: KubscriptionPlan
  setPlanJustSelected: (s: KubscriptionPlan) => void
}>

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>
) {
  const { children, ...rest } = props
  return (
    <Slide direction="left" ref={ref} {...rest}>
      {children}
    </Slide>
  )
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
  situation,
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
  const { data: invoices } = useInvoices()
  const { loading: loadingRealtyCount, data: realtyCount } = useRealtyCount()
  const { data: prefs, loading: loadingPrefs } = useKooptianPrefs()
  const loading = loadingPrefs || loadingRealtyCount
  const router = useRouter()
  const routeHash = useRouteHash()
  const notTooLateForTour =
    situation !== "mustSubscribe" || (!!kubscription && isWithinTourPeriod(kubscription))
  const [initiatingTour, setInitiatingTour] = useState(false)
  const updatePrefs = useUpdateKooptianPrefs()
  const updateKubscriptionTier = useUpsertKubscriptionTier()
  const { alerter } = useAlerts()
  const goToTour = () => {
    if (!planJustSelected || !prefs) {
      return
    }
    setInitiatingTour(true)
    const execute = async () => {
      await updatePrefs({ ...prefs, subscription: { takeTheTour: true } })
      await updateKubscriptionTier(planJustSelected.id)
      setSituation("touring")
    }
    execute().catch((e) => {
      alerter.tellKooptian(
        "An error occurred. Please try again.\nFor help, contact help@kooptick.com."
      )
      const adminMsg = "error updating preferred Kubscription tier"
      alerter.alertAdmin(adminMsg, adminMsg, e)
      setInitiatingTour(false)
    })
  }

  const [preference, setPreference] = useState<KubscriptionTier>()
  const [showTip1, setShowTip1] = useState(false)
  const [showTip2, setShowTip2] = useState(false)
  useEffect(() => {
    if (loading) {
      return
    }
    if (!planJustSelected) {
      return
    }
    setPreference(planJustSelected.id)
    setShowTip1(true)
  }, [loading, showTip1])
  useEffect(() => {
    if (loading) {
      return
    }
    if (!showTip1) {
      return
    }
    const timer = setTimeout(() => setShowTip2(true), 3500)
    return () => clearTimeout(timer)
  }, [loading, showTip1, showTip2])

  const isPaywalledPage =
    !router.asPath.startsWith("/onboard") &&
    router.asPath !== "" &&
    router.asPath !== "/" &&
    router.asPath !== "/dashboard"

  const didEverCreateAnInvoice = !!invoices?.invoices.length

  const open =
    isPaywalledPage &&
    !loadingKubscription &&
    !kubscription?.tier_active &&
    !kubscriptionError &&
    didEverCreateAnInvoice
  const tipPlan = plans === undefined || preference === undefined ? undefined : plans[preference]
  const tipEstimate = computeEstimateCents(tipPlan, realtyCount) / 100
  const estimateStarter = computeEstimateCents(plans && plans["starter"], realtyCount)
  const estimatePro = computeEstimateCents(plans && plans["pro"], realtyCount)
  const costEffectiveTier: KubscriptionTier = estimateStarter > estimatePro ? "pro" : "starter"
  const ok: ButtonSpec = {
    title: "Continue",
    action: () => setSituation("justAfterPlanSelection"),
    enabled: !loading && !!preference && !initiatingTour,
  }
  const tour: ButtonSpec = {
    title: "Not Now",
    action: () => goToTour(),
    enabled: !loading && !!preference && !initiatingTour,
    color: "secondary",
  }
  return (
    <Insist open={open} title={"Kooptick: Free 14-Day Trial"}>
      <Gv spacious>
        <Typography>
          {notTooLateForTour && !routeHash.endsWith("new-subscription")
            ? "Do you want to start the trial period now?"
            : "Compare the plans to see which one would be the more cost-effective."}
        </Typography>
        {!notTooLateForTour && (
          <span>
            <Typography className={classes.note}>Cancel anytime. Free to try out.</Typography>
          </span>
        )}{" "}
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
          <Fade in={false} timeout={2000}>
            <FormHelperText>
              You can cancel your plan for free before the trial ends.
            </FormHelperText>
          </Fade>
        </Gv>
        <div style={{ margin: "0.2em" }}>
          <Gh>
            <ContainedTextButton
              color={tour.color || "primary"}
              onClick={tour.action}
              key={tour.title}
              disabled={tour.enabled !== undefined && !tour.enabled}
            >
              {tour.title}
            </ContainedTextButton>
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

const JustBeforeCheckout: ComponentWithSituation = ({ setSituation, planJustSelected: plan }) => {
  const classes = useStyles()
  const { goToCheckout, initiatingCheckout } = useGoToCheckout(plan)
  const { data: prefs } = useKooptianPrefs()
  if (!plan || !prefs) {
    return <span />
  }
  return (
    <Insist open title={`Kooptick: the ${plan.name}`}>
      <Gv spacious>
        <Typography>To be taken to the checkout page, click Continue.</Typography>
        <Typography>You will not be charged during the trial period.</Typography>
        <LoadingBar loadingNextView={initiatingCheckout} />
        <FormHelperText>
          Cancel, upgrade, or downgrade anytime. First payment on {getXDaysFromNow(14)} if not
          cancelled.
        </FormHelperText>
        <div style={{ margin: "0.33em" }}>
          <Gh spread>
            <div />
            <ContainedTextButton
              className={classes.fixedSizeButton}
              disabled={initiatingCheckout}
              color={"secondary"}
              onClick={() => {
                setSituation("noDecisionYet")
              }}
            >
              <span>Back</span>
            </ContainedTextButton>
            <ContainedTextButton
              className={classes.fixedSizeButton}
              disabled={initiatingCheckout}
              color={"primary"}
              onClick={() => {
                goToCheckout()
              }}
            >
              <span>Continue</span>
            </ContainedTextButton>
            <div />
          </Gh>
        </div>
      </Gv>
    </Insist>
  )
}

export const SubscriptionLapsed: ComponentWithSituation = ({ planJustSelected }) => {
  const { goToCheckout, initiatingCheckout } = useGoToCheckout(planJustSelected)
  return (
    <Insist open title={"Payment Required"}>
      <Gv spacious>
        <Typography>It looks like your subscription is inactive.</Typography>
        <LoadingBar loadingNextView={initiatingCheckout} />
        <div style={{ margin: "0.33em" }}>
          <Gv>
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

const LoadingPaywall: ComponentWithSituation = () => {
  const { data: kubscription } = useKubscription()
  return (
    <Insist
      open={!!kubscription && !kubscription.tier_active}
      title={"Refreshing Subscription Details"}
    >
      <Gv spacious>
        <Gh>
          <Typography>Thank you for starting your subscription.</Typography>
        </Gh>
        <LoadingBar loadingNextView={true} />
        <Gh>
          <Typography>Your subscription info is updating.</Typography>
        </Gh>
        <div />
      </Gv>
    </Insist>
  )
}

const components: { [k in Situation]: ComponentWithSituation } = {
  noDecisionYet: NoDecisionYet,
  justAfterPlanSelection: JustBeforeCheckout,
  inGoodStanding: NoPaywall,
  mustSubscribe: MustSubscribe,
  touring: NoPaywall,
  subscriptionLapsed: SubscriptionLapsed,
  allegedSuccess: LoadingPaywall,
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

const getInitialState = (
  kubscription:
    | (Omit<
        KooptianSubscription,
        "kooptian" | "kooptian_id" | "last_stripe_subscription_item_id" | "__typename"
      > & { tier_preferred: KubscriptionTier })
    | null
    | undefined,
  routeHash: string,
  route: string,
  plans: KubscriptionPlans,
  prefs: KooptianPrefs,
  invoiceViewCount: number | undefined
) => {
  console.log("paywall inputs:", { kubscription, routeHash, route, plans, prefs, invoiceViewCount })
  let initialSituation: Situation
  let initialPlanSelected: KubscriptionPlan | undefined
  const hasExploredLittle = (invoiceViewCount || 0) < 3
  if (route.startsWith("/onboard")) {
    initialSituation = "touring"
    initialPlanSelected = undefined
  } else if (routeHash.endsWith("new-subscription")) {
    initialSituation = "noDecisionYet"
    initialPlanSelected = undefined
  } else if (
    (!kubscription || isWithinTourPeriod(kubscription)) &&
    route.startsWith("/invoices/create-batch")
  ) {
    // there is some bug where the paywall pops up right when they first create a batch
    // this is a hack to prevent that
    initialSituation = "touring"
    initialPlanSelected = undefined
  } else if (!kubscription) {
    if (hasExploredLittle) {
      initialSituation = "touring"
    } else {
      initialSituation = "noDecisionYet"
    }
    initialPlanSelected = undefined
  } else {
    if (route.endsWith("?success=true")) {
      initialSituation = "allegedSuccess"
    } else {
      initialPlanSelected = plans[kubscription.tier_preferred]
      if (!kubscription.tier_active) {
        if (prefs.subscription?.takeTheTour || hasExploredLittle) {
          if (isWithinTourPeriod(kubscription)) {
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
  }
  return { initialSituation, initialPlanSelected }
}

export const Paywall: React.FunctionComponent = () => {
  const { kooptian } = useAuth()
  const kubscriptionMaybe = useKubscription()
  const { data: kubscription } = kubscriptionMaybe
  const { data: plans } = useKubscriptionPlans()
  const { data: prefs } = useKooptianPrefs()
  const routeHash = useRouteHash()
  const router = useRouter()
  const { data: views } = useInvoiceViewCount()
  const route = router.asPath

  if (kubscriptionMaybe.loading || kubscriptionMaybe.error || !plans || !prefs || !kooptian) {
    return <span />
  }

  const { initialSituation, initialPlanSelected } = getInitialState(
    kubscription,
    routeHash,
    route,
    plans,
    prefs,
    views
  )
  console.log("paywall initial state:", { initialSituation, initialPlanSelected })

  return <PaywallHydrated {...{ initialSituation, initialPlanSelected }} />
}
