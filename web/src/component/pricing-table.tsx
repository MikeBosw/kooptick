import makeStyles from "@mui/styles/makeStyles"
import { Card, CardContent, Theme, Typography } from "@mui/material"
import React from "react"
import Gh from "./grid/gh"
import Gv from "./grid/gv"
import { useHorizontalSize } from "../lib/screen"

const useStylesPricingTable = makeStyles((theme: Theme) => ({
  largeScreenTable: {
    width: "54em",
    margin: "1px",
    boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.05)",
    borderRadius: "14px",
  },
  smallScreenTable: {
    background: "transparent",
  },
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
  planDetailsVertical: {
    width: "18em",
    borderLeft: "solid 1px rgb(0,0,0, 0.1)",
    borderBottom: "solid 1px rgb(0,0,0, 0.1)",
    borderTop: "solid 1px rgb(0,0,0, 0.1)",
    boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.05)",
    borderRadius: "14px",
    background: "white",
  },
  planDetailsHorizontal: {
    width: "18em",
    background: "white",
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
  side: "left" | "mid" | "right" | "top" | "bottom" | "center"
}> = ({ name, included, incremental, base, side }) => {
  const isVertical = side === "top" || side === "bottom" || side === "center"
  const classes = useStylesPricingTable()
  return (
    <div
      className={isVertical ? classes.planDetailsVertical : classes.planDetailsHorizontal}
      style={{
        borderRight:
          isVertical || side === "left" || side === "mid" ? "solid 1px rgb(0,0,0, 0.1)" : "",
      }}
    >
      <img
        src={`/${name}-img.jpg`}
        alt={name}
        style={
          isVertical
            ? { width: "100%", borderTopLeftRadius: "14px", borderTopRightRadius: "14px" }
            : {
              width: side === "left" || side === "mid" ? "100%" : "101%",
              position: "relative",
              top: side === "right" ? "-1px" : "0px",
              borderBottom:
                  side === "left" ? "solid 2px white" : side === "mid" ? "solid 2px white" : "none",
            }
        }
      />
      <Gv squish>
        <p />
        <Gh>
          <Typography variant={"h5"}>{name}</Typography>
        </Gh>
        <div style={{ height: "23px" }} />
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
            <FeatureRow mode={"a"}>Unlimited Bookings</FeatureRow>
            <FeatureRow mode={"b"}>Unlimited Invoices</FeatureRow>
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

const PlanTables: React.FunctionComponent = () => {
  const { widthInPx } = useHorizontalSize()
  if (widthInPx < 900) {
    return (
      <Gv spacious>
        <PlanDetails name={"Basic"} included={10} incremental={9} base={49} side={"top"} />
        <span />
        <PlanDetails name={"Starter"} included={20} incremental={7} base={99} side={"center"} />
        <span />
        <PlanDetails name={"Premium"} included={40} incremental={4} base={199} side={"bottom"} />
      </Gv>
    )
  }
  return (
    <Gh squish>
      <PlanDetails name={"Basic"} included={10} incremental={9} base={49} side={"left"} />
      <PlanDetails name={"Starter"} included={20} incremental={7} base={99} side={"mid"} />
      <PlanDetails name={"Premium"} included={40} incremental={4} base={199} side={"right"} />
    </Gh>
  )
}

export const PricingTable: React.FunctionComponent<{ boop?: string }> = ({ boop }) => {
  const classes = useStylesPricingTable()
  const { widthInPx } = useHorizontalSize()
  const isSmall = widthInPx < 900
  const isTiny = widthInPx < 500
  return (
    <Gv>
      <div style={{ height: "2em" }} />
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
          className={isSmall ? classes.smallScreenTable : classes.largeScreenTable}
          elevation={0}
        >
          <CardContent style={{ padding: 0 }}>
            <Gv>
              <PlanTables />
            </Gv>
          </CardContent>
        </Card>
      </Gh>
      <div style={{ height: "2em" }} />
      <Gh>
        <Card
          variant={"outlined"}
          square
          style={
            isTiny
              ? {
                width: "100vw",
                borderLeft: "none",
                borderRight: "none",
                background: "rgba(155, 255, 0, .4)",
              }
              : {
                background: "rgba(155, 255, 0, .3)",
              }
          }
        >
          <CardContent
            style={{
              padding: "8px",
              ...(isTiny
                ? { paddingLeft: "8px", paddingRight: "8px" }
                : { paddingLeft: "14px", paddingRight: "14px" }),
            }}
          >
            <Gv>
              <Gh>
                <Typography variant={"h6"} style={{ fontWeight: "400" }}>
                  Strong Money-Back Guarantee
                </Typography>
              </Gh>
              <Gh>
                <Typography>
                  100% {isTiny ? "refund" : "refundable"} in the first {isTiny ? "2" : "two"} months{" "}
                  {isTiny ? "if not satisfactory" : "unless satisfactory"}.
                </Typography>
              </Gh>
            </Gv>
          </CardContent>
        </Card>
      </Gh>
    </Gv>
  )
}
