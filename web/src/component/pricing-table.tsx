import makeStyles from "@mui/styles/makeStyles"
import { Card, CardContent, Theme, Typography } from "@mui/material"
import React from "react"
import Gh from "./grid/gh"
import Gv from "./grid/gv"

const useStylesPricingTable = makeStyles((theme: Theme) => ({
  transparentPricingBoop: {
    width: theme.spacing(22),
    padding: "5px 6px",
    boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.05)",
    borderRadius: theme.spacing(1),
    border: "1px solid rgb(0, 0, 0, 0.05)",
    background: theme.palette.primary.main,
    color: "white",
  },
  fadedGrayText: {
    color: "rgb(0,0,0, 0.66)",
  },
  fadedGrayTextLite: {
    color: "rgb(0,0,0, 0.5)",
  },
}))
const FeatureRow: React.FunctionComponent<{ mode: "a" | "b" }> = ({ mode, children }) => (
  <div
    style={{
      width: "100%",
      padding: "4px",
      letterSpacing: "0.04em",
      background: mode === "a" ? "rgb(0,0,0,0.0625)" : "",
    }}
  >
    <Gh squish>
      <Typography variant={"body2"}>{children}</Typography>
    </Gh>
  </div>
)
const PlanDetails: React.FunctionComponent<{
  name: string
  included: number
  incremental: number
  base: number
  side: "left" | "right"
}> = ({ name, included, incremental, base, side }) => {
  const classes = useStylesPricingTable()
  return (
    <div
      style={{
        width: "18em",
        borderRight: name.toLowerCase() === "starter" ? "solid 1px rgb(0,0,0, 0.1)" : "",
      }}
    >
      <img
        src={`/${name}-img.jpg`}
        alt={name}
        style={{
          width: side === "left" ? "100%" : "101%",
          position: "relative",
          top: "0px",
          borderBottom: side === "left" ? "solid 2px white" : "none",
        }}
      />
      <Gv squish>
        <p />
        <Gh>
          <Typography variant={"h6"}>{name}</Typography>
        </Gh>
        <div style={{ height: "19px" }} />
        <Gv squish>
          <Gh>
            <Typography variant={"body2"} className={classes.fadedGrayText}>
              Pay a flat rate for the first <b>{included}</b> properties.
            </Typography>
          </Gh>
          <div style={{ height: "12px" }} />
          <Gh>
            <Typography variant={"body2"} className={classes.fadedGrayText}>
              Then <b>${incremental}</b> per additional.
            </Typography>
          </Gh>
          <p />
          <p />
          <div style={{ height: `${side === "right" ? "1.5" : "0"}px` }} />
          <Gv squish>
            <FeatureRow mode={"a"}>
              <b>{included}</b> Properties Included
            </FeatureRow>
            <FeatureRow mode={"b"}>
              <b>${incremental}</b> per additional property
            </FeatureRow>
            <FeatureRow mode={"a"}>
              <b>Unlimited</b> Bookings
            </FeatureRow>
            <FeatureRow mode={"b"}>
              <b>Unlimited</b> Invoices
            </FeatureRow>
            <FeatureRow mode={"a"}>Onboarding & Support</FeatureRow>
          </Gv>
          <div style={{ height: "20px" }} />
          <Gh>
            <Typography variant={"h6"} className={"foo"}>
              ${base}
            </Typography>
            <Typography variant={"body1"} className={classes.fadedGrayText}>
              &nbsp;/ month
            </Typography>
          </Gh>
          <div style={{ height: "5px" }} />
          <Gh>
            <Typography variant={"body2"} className={classes.fadedGrayTextLite}>
              Cancel anytime.
            </Typography>
          </Gh>
          <div style={{ height: "7px" }} />
          <Gh>
            <Typography variant={"body2"} className={classes.fadedGrayTextLite}>
              Includes free 14-day trial.
            </Typography>
          </Gh>
          <div style={{ height: "15px" }} />
        </Gv>
      </Gv>
    </div>
  )
}
export const PricingTable: React.FunctionComponent<{ boop?: string }> = ({ boop }) => {
  const classes = useStylesPricingTable()
  return (
    <Gv>
      {boop !== "" && (
        <Gh>
          <Card className={classes.transparentPricingBoop}>
            <Gh>
              <Typography variant={"body1"}>{boop || "Flexible Pricing"}</Typography>
            </Gh>
          </Card>
        </Gh>
      )}
      {boop !== "" && <p />}
      <Gh>
        <Card
          style={{
            width: "36em",
            margin: "1px",
            boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.05)",
            borderRadius: "14px",
          }}
          elevation={0}
        >
          <CardContent style={{ padding: 0 }}>
            <Gv>
              <Gh squish>
                <PlanDetails
                  name={"Starter"}
                  included={20}
                  incremental={7}
                  base={99}
                  side={"left"}
                />
                <PlanDetails
                  name={"Premium"}
                  included={40}
                  incremental={4}
                  base={199}
                  side={"right"}
                />
              </Gh>
            </Gv>
          </CardContent>
        </Card>
      </Gh>
    </Gv>
  )
}
