import uuid4 from "../uuid4"
import Client from "../../entity/client"
import BookingValuation from "../../entity/booking-valuation"
import {
  bookingValuationCopy,
  getManagementRate,
  getManagementRateAsFee,
} from "./booking-computation"

export const createDefaultClientBookingValuation = (
  client: Client,
  defaultBookingValuation: BookingValuation
): BookingValuation => {
  const managementRateAsFee = getManagementRateAsFee(defaultBookingValuation)
  const defaultManagementRate = getManagementRate(defaultBookingValuation)
  return bookingValuationCopy(
    defaultBookingValuation.withRevisedFee(managementRateAsFee, {
      amount: `${client.vendorManagementRate || defaultManagementRate}`,
      displayName: "Management Rate",
    }),
    { id: uuid4(), isDefault: false }
  )
}
