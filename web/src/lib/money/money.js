"use strict"
Object.defineProperty(exports, "__esModule", { value: true })
exports.toDollarFormat = exports.stringToCents = void 0
exports.stringToCents = function (s) {
  var sDigitsOnly = s.replace(/[^0-9.-]/, "")
  if (sDigitsOnly.indexOf(".") < 0) {
    return Number(sDigitsOnly) * 100
  }
  var beforeDecimal = sDigitsOnly.substring(0, sDigitsOnly.indexOf("."))
  var afterDecimal = sDigitsOnly.substring(sDigitsOnly.indexOf(".") + 1)
  if (!beforeDecimal.match(/^-?[0-9]+$/)) {
    throw new Error("not a valid currency amount: " + s)
  }
  if (!afterDecimal.match(/^[0-9]?[0-9]?$/)) {
    throw new Error("not a valid currency amount: " + s)
  }
  return Number.parseInt(beforeDecimal) * 100 + Number.parseInt(afterDecimal.padEnd(2, "0"))
}
exports.toDollarFormat = function (n) {
  var s = String(Math.round(n * 100) / 100.0)
  var hasDot = s.indexOf(".") >= 0
  var pre = s.substring(0, hasDot ? s.indexOf(".") : s.length) || ""
  var post = (hasDot && s.substring(s.indexOf(".") + 1)) || ""
  return pre.padStart(1, "0") + "." + post.padEnd(2, "0")
}
