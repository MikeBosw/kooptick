import React, { useState } from "react"
import BookingValuation from "../../entity/booking-valuation"
import Gv from "../grid/gv"
import NetIncomeFormulaView from "./net-income-formula-view"
import NamedFeesView from "./named-fees-view"

const BookingValuationView: React.FunctionComponent<{ valuation: BookingValuation }> = ({
  valuation,
}) => {
  const [highlightNetIncome, setHighlightNetIncome] = useState(false)
  return (
    <Gv spacious>
      <NamedFeesView
        valuation={valuation}
        onNetIncomeConflict={() => setHighlightNetIncome(true)}
      />
      <div />
      <NetIncomeFormulaView
        valuation={valuation}
        highlight={highlightNetIncome}
        setHighlight={setHighlightNetIncome}
      />
    </Gv>
  )
}

export default BookingValuationView
