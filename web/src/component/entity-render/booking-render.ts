import { BookingMeta, HasBookingFields, isCancellation } from "../../entity/booking"
import { entityMetaFactory } from "../../entity/entity"
import { timeRangeToDateStr, tsToDateStr } from "../../lib/time/time"
import { toSentenceCase } from "../../lib/text/text"

const BookingRenderMeta = entityMetaFactory(() =>
  BookingMeta.builder()
    .withRender("startTs", tsToDateStr)
    .withRender("endTs", tsToDateStr)
    .withRender("range", timeRangeToDateStr)
    .withRender("guest", (g) => g?.split(" ").first() || "")
    .withRender("status", (s, b) => renderStatus(b, s))
    .build()
)

function getStatusLabel(s: string): string {
  const clean = s.toLocaleLowerCase().replaceAll("_", " ")
  const word = clean.startsWith("book") || clean.startsWith("stay") ? "stay" : clean
  return toSentenceCase(word)
}

export function renderStatus(booking: HasBookingFields, status: string): string {
  return isCancellation(booking) ? "Cancel" : getStatusLabel(status)
}

export default BookingRenderMeta
