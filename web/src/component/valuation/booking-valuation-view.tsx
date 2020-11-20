import React, { useState } from "react"
import BookingValuation from "../../entity/booking-valuation"
import Gv from "../grid/gv"
import NetIncomeFormulaView from "./net-income-formula-view"
import NamedFeesView from "./named-fees-view"

const BookingValuationView: React.FunctionComponent<{
  valuation: BookingValuation
  closing: boolean
}> = ({ valuation, closing }) => {
  const [highlightNetIncome, setHighlightNetIncome] = useState(false)
  const [highlightCount, setHighlightCount] = useState(0)
  const [active, setActive] = useState<"named-fees" | "net-income-formula">()
  return (
    <Gv spacious>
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
      <div />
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
