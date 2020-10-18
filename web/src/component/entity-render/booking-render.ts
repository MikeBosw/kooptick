import { BookingMeta, SYNTHETIC_MYSTERY_FEE } from "../../entity/booking"
import { meta } from "../../entity/entity"
import { timeRangeToDateStr, tsToDateStr } from "../../lib/time/time"
import { centsToString } from "../../lib/money/money"

const BookingRenderMeta = meta(BookingMeta)
  .withRender("startTs", tsToDateStr)
  .withRender("endTs", tsToDateStr)
  .withRender("range", timeRangeToDateStr)
  .withRender("guest", (g) => g?.split(" ").first() || "")
  .withRender("status", (s) => s.replaceAll("_", " ").toLowerCase().split(" ")[0])
  .withRender("revenueCents", (r, b) => {
    return centsToString(r - (b.feeCentsByName.get(SYNTHETIC_MYSTERY_FEE) || 0))
  })
  .build()

export default BookingRenderMeta
