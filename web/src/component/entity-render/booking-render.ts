import { BookingMeta } from "../../entity/booking"
import { meta } from "../../entity/entity"
import { timeRangeToDateStr, tsToDateStr } from "../../lib/time/time"

const BookingRenderMeta = meta(BookingMeta)
  .withRender("startTs", tsToDateStr)
  .withRender("endTs", tsToDateStr)
  .withRender("range", timeRangeToDateStr)
  .build()

export default BookingRenderMeta
