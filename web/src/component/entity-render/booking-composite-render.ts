import { entityMetaFactory } from "../../entity/entity"
import { timeRangeToDateStr, tsToDateStr } from "../../lib/time/time"
import { BookingCompositeMeta } from "../../entity/booking-composite"
import { centsToDollarString } from "../../lib/money/money"
import { computeNetFeeCents, computePayoutCents } from "../../lib/invoice/booking-computation"

const BookingCompositeRenderMeta = entityMetaFactory(() =>
  BookingCompositeMeta.builder()
    .withRender("startTs", tsToDateStr)
    .withRender("endTs", tsToDateStr)
    .withRender("range", timeRangeToDateStr)
    .withRender("guest", (g) => g?.split(" ").first() || "unknown")
    .withRender("status", (s) => s.replaceAll("_", " ").toLowerCase().split(" ")[0])
    .withRender("guestPaymentCentsImaginary", (r, b) =>
      centsToDollarString(computePayoutCents(b, b.valuation, b.context))
    )
    .withRender("feeCentsByName", (f, b) =>
      centsToDollarString(computeNetFeeCents(b, b.valuation, b.context))
    )
    .withRender("realty", (_, b) => b.realty.name)
    .build()
)

export default BookingCompositeRenderMeta
