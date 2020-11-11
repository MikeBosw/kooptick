import React from "react"
import BookingValuation from "../../entity/booking-valuation"
import Gv from "../grid/gv"
import NetIncomeFormulaView from "./net-income-formula-view"
import NamedFeeView from "./named-fee-view"

const BookingValuationView: React.FunctionComponent<{ valuation: BookingValuation }> = ({
  valuation,
}) => {
  return (
    <Gv spacious>
      <NamedFeeView valuation={valuation} />
      <div />
      <NetIncomeFormulaView valuation={valuation} />
    </Gv>
  )
}

export default BookingValuationView
