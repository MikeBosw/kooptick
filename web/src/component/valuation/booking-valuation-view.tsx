import React, { useState } from "react"
import BookingValuation from "../../entity/booking-valuation"
import Gv from "../grid/gv"
import NetIncomeFormulaView from "./net-income-formula-view"
import NamedFeesView from "./named-fees-view"
import { Typography } from "@material-ui/core"

import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"
import Banner from "../banner/banner"

const SHOW_NAMED_FEES_EDITOR = process.env.NEXT_PUBLIC_SHOW_NAMED_FEES === "true"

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
      {SHOW_NAMED_FEES_EDITOR && <Banner value={"Default Fees"} />}
      {SHOW_NAMED_FEES_EDITOR && (
        <Gv>
          <Typography variant={"body2"} className={classes.explanation}>
            <b>Cleaning Fee</b> is what you normally charge for a single cleaning.
          </Typography>
          <Typography variant={"body2"} className={classes.explanation}>
            This may depend on the property, but here you can set a default.
          </Typography>
          <span />
          <span />
          <Typography variant={"body2"} className={classes.explanation}>
            <b>Management Rate</b> is the percentage of booking income you earn.
          </Typography>
          <Typography variant={"body2"} className={classes.explanation}>
            This too may vary, but again, you can set a default.
          </Typography>
          <span />
          <span />
          <Typography variant={"body2"} className={classes.explanation}>
            {"Don't worry about one-off fees like laundry. That comes later."}
          </Typography>
          <span />
        </Gv>
      )}
      {SHOW_NAMED_FEES_EDITOR && (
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
      )}
      <span />
      <Banner value={"Booking Income"} />
      <NetIncomeFormulaView
        closing={closing || active === "named-fees"}
        valuation={valuation}
        highlight={highlightNetIncome}
        setHighlight={setHighlightNetIncome}
        onBeginEdit={() => setActive("net-income-formula")}
      />
    </Gv>
  )
}

export default BookingValuationView
