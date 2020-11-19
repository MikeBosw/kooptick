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
  return (
    <Gv spacious>
      <NamedFeesView
        closing={closing}
        valuation={valuation}
        onNetIncomeConflict={() => {
          if (highlightCount >= 1) {
            return
          }
          setHighlightNetIncome(true)
          setHighlightCount(highlightCount + 1)
        }}
      />
      <div />
      <NetIncomeFormulaView
        valuation={valuation}
        highlight={highlightNetIncome}
        setHighlight={setHighlightNetIncome}
        closing={closing}
      />
    </Gv>
  )
}

export default BookingValuationView
