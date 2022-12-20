import React, { useContext } from "react"
import { be } from "../../nulls"
import BookingValuation from "../../../entity/booking-valuation"

type Context = { defaultBookingValuation?: BookingValuation }

const noValuation: Context = {}

export const BookingValuationContext = React.createContext(noValuation)

export const DefaultBookingValuationProvider: React.FunctionComponent<{
  value: BookingValuation | undefined
}> = ({ value, children }) => {
  return (
    <BookingValuationContext.Provider value={{ defaultBookingValuation: value }}>
      {children}
    </BookingValuationContext.Provider>
  )
}
export const useDefaultBookingValuation = (): Context => be(useContext(BookingValuationContext))
