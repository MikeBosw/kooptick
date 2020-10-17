import { BookingMeta } from "../../entity/booking"
import { meta } from "../../entity/entity"
import { timeRangeToDateStr, tsToDateStr } from "../../lib/time/time"
import { toSentenceCase } from "../../lib/text/text"

const BookingRenderMeta = meta(BookingMeta)
  .withRender("startTs", tsToDateStr)
  .withRender("endTs", tsToDateStr)
  .withRender("range", timeRangeToDateStr)
  .withRender("status", (s) => s.replaceAll("_", " ").toLowerCase())
  .build()

export default BookingRenderMeta
