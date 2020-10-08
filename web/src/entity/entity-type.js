"use strict"
Object.defineProperty(exports, "__esModule", { value: true })
exports.isEntityType = exports.EntityWords = void 0
exports.EntityWords = {
  invoice: { singular: "invoice", plural: "invoices", path: "invoices" },
  realty: { singular: "property", plural: "properties", path: "realties" },
  booking: { singular: "booking", plural: "bookings", path: "bookings" },
}
exports.isEntityType = function (entity) {
  if (entity === "invoice" || entity === "realty" || entity == "booking") {
    return entity
  }
  return undefined
}
