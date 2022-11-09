import { makeStyles } from "@material-ui/core/styles"
import {
  Fade,
  FormControlLabel,
  FormHelperText,
  Link,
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
} from "../../lib/data/kubscription-ops"
import { useRealtyCount } from "../../lib/data/realty-ops"
import { toSentenceCase } from "../../lib/text/text"
import { KubscriptionPlan, KubscriptionTier } from "../../lib/data/transform/kubscription-transform"
import moment from "moment"

const useStyles = makeStyles((theme: Theme) => ({
  checkoutFrame: {
    width: "33em",
    height: "33em",
  },
  priceEstimate: {
    color: theme.palette.primary.main,
    fontWeight: "bold",
  },
  fixedSizeButton: {},
  note: {
    color: theme.palette.text.secondary,
  },
}))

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

type Situation = "noPlanSelectedYet" | "justAfterPlanSelection" | "showCheckout"

const desc = (selection: KubscriptionPlan | "explore"): string => {
  if (selection === "explore") {
    return "Explore the application today and decide tomorrow"
  }
  return (
    `${toSentenceCase(selection.id)} Plan: ` +
    `$${selection.flat_rate_cents / 100} for the first ` +
    `${selection.realties_included} properties, then ` +
    `$${selection.cents_per_additional / 100} per additional`
  )
}

const computeEstimate = (plan: KubscriptionPlan, realties: number): number => {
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

  const open = !loadingKubscription && !kubscription && !kubscriptionError
  const tipPlan = plans === undefined || preference === undefined ? undefined : plans[preference]
  const tipEstimate =
    ((!!tipPlan && realtyCount !== undefined && computeEstimate(tipPlan, realtyCount)) || 10000) /
    100
  const ok: ButtonSpec = {
    title: "Next",
    action: () => setSituation("justAfterPlanSelection"),
    enabled: !!preference,
  }
  return (
    <Insist open title={"Kooptick: Free 14-Day Trial"}>
      <Gv spacious>
        <Typography>Select a plan to see which one works best.</Typography>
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
                  />
                }
                label={!!plans && desc(plans[p])}
              />
            ))}
          </RadioGroup>
        </div>
        <Gv>
          <Fade in={true}>
            {preference === undefined ? (
              <Typography>Includes unlimited invoices and bookings.</Typography>
            ) : (
              <Typography>
                {`With ${realtyCount} active properties, you'd pay `}
                <span className={classes.priceEstimate}>{`$${tipEstimate}`}</span>
                {" a month starting "}
                <span className={classes.priceEstimate}>{getXDaysFromNow(14)}.</span>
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

const JustAfterPlanSelection: ComponentWithSituation = ({
  setSituation,
  planJustSelected: plan,
}) => {
  const classes = useStyles()
  const [preference, setPreference] = useState<"now" | "change">("now")
  return (
    <Insist open title={`Kooptick: the ${plan?.name}`}>
      <Gv spacious>
        <Typography>Would you like to activate your trial period?</Typography>
        <RadioGroup>
          <FormControlLabel
            control={
              <Radio
                onClick={() => {
                  setPreference("now")
                }}
                checked={preference === "now"}
              />
            }
            label={"Yes, give me full access. Free for 14 days."}
          />
          <FormControlLabel
            control={
              <Radio
                onClick={() => {
                  setPreference("change")
                }}
                checked={preference === "change"}
              />
            }
            label={"No, I want to change my plan."}
          />
        </RadioGroup>
        <FormHelperText>
          Cancel, upgrade, or downgrade anytime. First payment on {getXDaysFromNow(14)} if not
          cancelled.
        </FormHelperText>
        <div style={{ margin: "0.2em" }}>
          <Gh>
            <ContainedTextButton
              className={classes.fixedSizeButton}
              color={preference === "now" ? "primary" : "secondary"}
              onClick={() => {
                if (preference === "now") {
                  // here is where we go to the Checkout page
                } else {
                  setSituation("noPlanSelectedYet")
                }
              }}
            >
              {preference === "now" ? <span>Next</span> : <span>Back</span>}
            </ContainedTextButton>
          </Gh>
        </div>
      </Gv>
    </Insist>
  )
}

const ShowCheckout: ComponentWithSituation = ({ planJustSelected }) => {
  const classes = useStyles()
  const { loading: loadingCheckout, data: checkout } = useCheckoutSession()

  const [countdown, setCountdown] = useState(4400)
  console.log({ checkout })
  const url =
    "https://checkout.stripe.com/c/pay/cs_test_a1mOhyGNy7sgJT9BgwZeaVBkGCjT4e8JwO7ZbpKjlaRiWZHFmuLzVfxBgv#fidkdWxOYHwnPyd1blpxYHZxWjA0SUxAQzdJXVRSbUxzYD1oYkhzdVAzQWtLc0NLMUNvV2Ezb1xdYjFdaGlJXWc8Z31OSzJIdlxUV01hdnRmYG9UfURJcVA1NEQ3RkdNRmR3Z2R3dDBJdXwyNTVGQ0ZvQXJjaicpJ2N3amhWYHdzYHcnP3F3cGApJ2lkfGpwcVF8dWAnPyd2bGtiaWBabHFgaCcpJ2BrZGdpYFVpZGZgbWppYWB3dic%2FcXdwYHgl"
  useEffect(() => {
    if (url == undefined) {
      return
    }
    if (countdown <= 0) {
      window.open(url, "_self")
      return
    }
    const timeout = setTimeout(() => {
      setCountdown(countdown - 200)
    }, 200)
    return () => clearInterval(timeout)
  }, [url, countdown])
  const sec = Math.max(Math.round(countdown / 1000), 1)
  return (
    <Insist open={true} title={`Kooptick: the ${planJustSelected?.name}`}>
      <Gv spacious>
        <div>
          You will be now taken to the <Link href={url}>checkout</Link> page.
        </div>
      </Gv>
    </Insist>
  )
}

type ComponentWithSituation = React.FunctionComponent<{
  setSituation: (s: Situation) => void
  planJustSelected?: KubscriptionPlan
  setPlanJustSelected: (s: KubscriptionPlan) => void
}>

const components: { [k in Situation]: ComponentWithSituation } = {
  noPlanSelectedYet: NoDecisionYet,
  showCheckout: ShowCheckout,
  justAfterPlanSelection: JustAfterPlanSelection,
}

export const Paywall: React.FunctionComponent = () => {
  const [situation, setSituation] = useState<Situation>()
  const [planJustSelected, setPlanJustSelected] = useState<KubscriptionPlan>()
  if (!situation) {
    return <span />
  }
  const Component = components[situation]

  return (
    <Component
      setSituation={setSituation}
      planJustSelected={planJustSelected}
      setPlanJustSelected={setPlanJustSelected}
    />
  )
}
