import { entityMetaFactory } from "../../entity/entity"
import { timeRangeToDateStr, tsToDateStr } from "../../lib/time/time"
import { BookingCompositeMeta } from "../../entity/booking-composite"

const BookingCompositeRenderMeta = entityMetaFactory(() =>
  BookingCompositeMeta.builder()
    .withRender("startTs", tsToDateStr)
    .withRender("endTs", tsToDateStr)
    .withRender("range", timeRangeToDateStr)
    .withRender("guest", (g) => g?.split(" ").first() || "")
    .withRender("status", (s) => s.replaceAll("_", " ").toLowerCase().split(" ")[0])
    .build()
)

export default BookingCompositeRenderMeta
