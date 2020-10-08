"use strict"
Object.defineProperty(exports, "__esModule", { value: true })
exports.BookingMeta = exports.SYNTHETIC_MYSTERY_FEE = void 0
/**
 * Hostfully gives us a total and a subTotal for each booking. There is no way to get from total to
 * subTotal using the fees they give us. And we only care about the subTotal, apparently. In order
 * to make the (revenue - fees) math add up, we insert a synthetic mystery fee that gets us from
 * total to subtotal.
 */
exports.SYNTHETIC_MYSTERY_FEE = "SYNTHETIC_MYSTERY_FEE"
exports.BookingMeta = {
  startTs: {
    name: "Start",
    render: function (t) {
      return new Date(t).toLocaleDateString()
    },
  },
  endTs: {
    name: "End",
    render: function (t) {
      return new Date(t).toLocaleDateString()
    },
  },
  status: { name: "Status" },
  revenueCents: { name: "Revenue" },
  feeCentsByName: undefined,
}
