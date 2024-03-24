import { entityMetaFactoryWithCtx } from "../../entity/entity"
import { timeRangeToDateStr, tsToDateStr } from "../../lib/time/time"
import BookingComposite, { BookingCompositeMeta } from "../../entity/booking-composite"
import { centsToMoneyStringUnadorned } from "../../lib/money/money"
import { computeNetFeeCents, computePayoutCents } from "../../lib/invoice/booking-computation"
import { Currency } from "../../lib/money/currency"

const BookingCompositeRenderMeta = entityMetaFactoryWithCtx<BookingComposite, Currency>(
  (ctx: Currency) =>
    BookingCompositeMeta.builder()
      .withRender("startTs", tsToDateStr)
      .withRender("endTs", tsToDateStr)
      .withRender("range", timeRangeToDateStr)
      .withRender("guest", (g) => g?.split(" ").first() || "unknown")
      .withRender("status", (s) => s.replaceAll("_", " ").toLowerCase().split(" ")[0])
      .withRender("guestPaymentCentsImaginary", (r, b) =>
        centsToMoneyStringUnadorned(ctx, computePayoutCents(b, b.valuation, b.context))
      )
      .withRender("feeCentsByNameSigned", (f, b) =>
        centsToMoneyStringUnadorned(ctx, computeNetFeeCents(b, b.valuation, b.context))
      )
      .withRender("realty", (_, b) => b.realty.name)
      .build()
)

export default BookingCompositeRenderMeta
