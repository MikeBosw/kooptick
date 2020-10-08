"use strict"
Object.defineProperty(exports, "__esModule", { value: true })
var JsonSafe = {
  stringify: function (o) {
    try {
      return JSON.stringify(o)
    } catch (e) {
      return o.toString()
    }
  },
}
exports.default = JsonSafe
