"use strict"
Object.defineProperty(exports, "__esModule", { value: true })
exports.mustBe = void 0
exports.mustBe = function (value) {
  if (value === null || value === undefined) {
    throw new Error("not present")
  }
  return value
}
