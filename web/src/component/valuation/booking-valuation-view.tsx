import React, { useState } from "react"
import BookingValuation from "../../entity/booking-valuation"
import Gv from "../grid/gv"
import NetIncomeFormulaView from "./net-income-formula-view"
import NamedFeesView from "./named-fees-view"
import Banner from "../banner/banner"
import Gh from "../grid/gh"
import ContainedTextButton from "../contained-text-button"
import {
  bookingValuationCopy,
  createBookingValuationDefault,
} from "../../lib/invoice/booking-computation"
import { AlertError } from "../../lib/alerts/alerts"
import { toSentenceCase } from "../../lib/text/text"
import { useAlerts } from "../../lib/alerts/alerts-context"
import { useUpdateBookingValuation } from "../../lib/data/booking-valuation-ops"

const SHOW_NAMED_FEES_EDITOR = process.env.NEXT_PUBLIC_SHOW_NAMED_FEES === "true"

const BookingValuationView: React.FunctionComponent<{
  valuation: BookingValuation
  closing: boolean
  onboarding: boolean
}> = ({ valuation, closing, onboarding }) => {
  const [highlightNetIncome, setHighlightNetIncome] = useState(false)
  const [highlightCount, setHighlightCount] = useState(0)
  const [active, setActive] = useState<"named-fees" | "net-income-formula">()
  const { alerter } = useAlerts()
  const updateValuation = useUpdateBookingValuation()

  const reset = () => {
    const fromScratch = createBookingValuationDefault()
    console.log("brand new booking valuation:", { fromScratch })
    const newValuation = bookingValuationCopy(fromScratch, { id: valuation.id })
    console.log("updating booking valuation to:", { newValuation })
    updateValuation(newValuation).catch((e) => {
      alerter.tellKooptian(
        e instanceof AlertError
          ? toSentenceCase(e.message)
          : "Oh no! An error occurred.\nPlease try again in a minute."
      )
    })
  }

  return (
    <Gv spacious>
      {SHOW_NAMED_FEES_EDITOR && <Banner value={"Default Fees"} />}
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
        onboarding={onboarding}
      />
      {!onboarding && (
        <Gh>
          <ContainedTextButton onClick={reset}>Reset</ContainedTextButton>
        </Gh>
      )}
    </Gv>
  )
}

export default BookingValuationView
