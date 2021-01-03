import React, { useState } from "react"
import BookingValuation from "../../entity/booking-valuation"
import Gv from "../grid/gv"
import NetIncomeFormulaView from "./net-income-formula-view"
import NamedFeesView from "./named-fees-view"
import { Typography } from "@material-ui/core"

import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"
import Banner from "../banner/banner"

const useStyles = makeStyles((theme: Theme) => ({
  explanation: {
    maxWidth: theme.spacing() * 55,
    paddingLeft: theme.spacing() * 2,
  },
}))

const BookingValuationView: React.FunctionComponent<{
  valuation: BookingValuation
  closing: boolean
}> = ({ valuation, closing }) => {
  const classes = useStyles()
  const [highlightNetIncome, setHighlightNetIncome] = useState(false)
  const [highlightCount, setHighlightCount] = useState(0)
  const [active, setActive] = useState<"named-fees" | "net-income-formula">()
  return (
    <Gv spacious>
      <Banner value={"Define Standard Fees"} />
      <Gv>
        <Typography variant={"body2"} className={classes.explanation}>
          <b>Cleaning Fee</b> is what you charge for a standard cleaning.
        </Typography>
        <span />
        <Typography variant={"body2"} className={classes.explanation}>
          <b>Management Rate</b> is the percentage you earn of booking income.
        </Typography>
      </Gv>
      <NamedFeesView
        closing={closing || active === "net-income-formula"}
        valuation={valuation}
        onNetIncomeConflict={() => {
          if (highlightCount >= 1) {
            return
          }
          setHighlightNetIncome(true)
          setHighlightCount(highlightCount + 1)
        }}
        onBeginEdit={() => setActive("named-fees")}
      />
      <span />
      <Banner value={"Define Booking Income"} />
      <NetIncomeFormulaView
        closing={closing || active === "named-fees"}
        valuation={valuation}
        highlight={highlightNetIncome}
        setHighlight={setHighlightNetIncome}
        onBeginEdit={() => setActive("net-income-formula")}
      />
      <Gv>
        <Typography variant={"body2"} className={classes.explanation}>
          <b>Booking Income</b> is what the client earns from each payout.
        </Typography>
      </Gv>
    </Gv>
  )
}

export default BookingValuationView
