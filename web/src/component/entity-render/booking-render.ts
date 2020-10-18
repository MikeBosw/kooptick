import { BookingMeta } from "../../entity/booking"
import { meta } from "../../entity/entity"
import { timeRangeToDateStr, tsToDateStr } from "../../lib/time/time"
import { centsToString, toDollarFormat } from "../../lib/money/money"

const BookingRenderMeta = meta(BookingMeta)
  .withRender("startTs", tsToDateStr)
  .withRender("endTs", tsToDateStr)
  .withRender("range", timeRangeToDateStr)
  .withRender("guest", (g) => g?.split(" ").first() || "")
  .withRender("status", (s) => s.replaceAll("_", " ").toLowerCase().split(" ")[0])
  .withRender("revenueCents", centsToString)
  .build()

export default BookingRenderMeta
