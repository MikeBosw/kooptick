import { BookingMeta } from "../../entity/booking"
import { meta } from "../../entity/entity"
import { timeRangeToDateStr, tsToDateStr } from "../../lib/time/time"

const BookingRenderMeta = meta(BookingMeta)
  .withRender("startTs", tsToDateStr)
  .withRender("endTs", tsToDateStr)
  .withRender("range", timeRangeToDateStr)
  .withRender("guest", (g) => g?.split(" ").first() || "[unspecified]")
  .withRender("status", (s) => s.replaceAll("_", " ").toLowerCase().split(" ")[0])
  .build()

export default BookingRenderMeta
