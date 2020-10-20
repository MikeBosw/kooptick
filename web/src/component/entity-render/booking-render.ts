import Booking, { BookingMeta } from "../../entity/booking"
import {
  EntityMeta,
  meta,
  EntityMetaFactory,
  EntityMetaBuilder,
  entityMetaFactory,
} from "../../entity/entity"
import { timeRangeToDateStr, tsToDateStr } from "../../lib/time/time"

const BookingRenderMeta = entityMetaFactory(() =>
  BookingMeta.builder()
    .withRender("startTs", tsToDateStr)
    .withRender("endTs", tsToDateStr)
    .withRender("range", timeRangeToDateStr)
    .withRender("guest", (g) => g?.split(" ").first() || "")
    .withRender("status", (s) => s.replaceAll("_", " ").toLowerCase().split(" ")[0])
    .build()
)

export default BookingRenderMeta
