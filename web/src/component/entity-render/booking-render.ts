import { BookingMeta } from "../../entity/booking"
import { meta } from "../../entity/entity"
import { tsToDateStr } from "../../lib/time/time"

const BookingRenderMeta = meta(BookingMeta)
  .withRender("startTs", tsToDateStr)
  .withRender("endTs", tsToDateStr)
  .build()

export default BookingRenderMeta
