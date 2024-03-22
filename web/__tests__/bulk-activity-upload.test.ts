import {
  ActivityCsvHeadersProposal,
  inferColumnMeanings,
  lineToRow,
} from "../src/lib/activity/bulk-activity-upload"

import Realty from "../src/entity/realty"

import { existsSync } from "fs"
import { readFileSync } from "node:fs"
import assert from "node:assert"
import { USD } from "../src/lib/money/currency"

describe("lineToRow tests", () => {
  it("should handle zero quotes", () => {
    expect(lineToRow("a,b,c")).toEqual({ row: ["a", "b", "c"] })
  })
  it("should handle commas in quotes", () => {
    expect(lineToRow("a,\"b,f,g\",c")).toEqual({ row: ["a", "b,f,g", "c"] })
  })

  it("should handle quotes in middle", () => {
    expect(lineToRow("a,\"b\",c")).toEqual({ row: ["a", "b", "c"] })
  })

  it("should handle quotes not next to comma", () => {
    expect(lineToRow("a,b\"\"f,c")).toEqual({ reason: "quotes not next to comma" })
  })

  it("should handle single quoted value", () => {
    expect(lineToRow("\"b,f,g\"")).toEqual({ row: ["b,f,g"] })
  })

  it("should handle single unquoted value", () => {
    expect(lineToRow("abc")).toEqual({ row: ["abc"] })
  })

  it("should handle quotes at start", () => {
    expect(lineToRow("\"a\",b,c")).toEqual({ row: ["a", "b", "c"] })
  })

  it("should handle quotes at end", () => {
    expect(lineToRow("a,b,\"c\"")).toEqual({ row: ["a", "b", "c"] })
  })

  it("should handle a blank at the end", () => {
    expect(lineToRow("a,b,c,")).toEqual({ row: ["a", "b", "c", ""] })
  })

  it("should handle a blank at the start", () => {
    expect(lineToRow(",a,b,c")).toEqual({ row: ["", "a", "b", "c"] })
  })

  it("should handle a blank at the start, middle, and end", () => {
    expect(lineToRow(",a,,c,")).toEqual({ row: ["", "a", "", "c", ""] })
  })

  it("should handle a quoted blank at the start, middle, and end", () => {
    expect(lineToRow("\"\",a,\"\",c,\"\"")).toEqual({ row: ["", "a", "", "c", ""] })
  })

  it("should handle a trailing quote", () => {
    expect(lineToRow("a,\"b\",c\"")).toEqual({ reason: "unbalanced quotes" })
  })
})

describe("inferColumnMeanings tests", () => {
  const rowOrDie = (result: { row: readonly string[] } | { row?: undefined; reason: string }) => {
    if (result.row !== undefined) {
      return result.row
    }
    throw new Error(result.reason)
  }
  const REALTIES_FILE = "__tests__/realties.json"
  const ACTIVITY_FILE = "__tests__/activity.csv"
  assert(existsSync(REALTIES_FILE), `${REALTIES_FILE} file not found`)
  assert(existsSync(ACTIVITY_FILE), `${ACTIVITY_FILE} file not found`)
  const realties: readonly Realty[] = existsSync(REALTIES_FILE)
    ? JSON.parse(readFileSync(REALTIES_FILE).toString())
    : []
  const activity: readonly string[] = existsSync(ACTIVITY_FILE)
    ? readFileSync(ACTIVITY_FILE).toString().split("\n")
    : []
  const headers = rowOrDie(lineToRow(activity[0]))
  const rows = activity.slice(1).map((line) => rowOrDie(lineToRow(line)))
  const resultMaybe = inferColumnMeanings(headers, rows, realties, USD)
  if (resultMaybe.reason !== undefined) {
    throw new Error("failed to infer column meanings: " + resultMaybe.reason)
  }
  const result: ActivityCsvHeadersProposal = resultMaybe
  it("should have loaded realties.json from within same dir as this test", () => {
    expect(realties.length).toBeGreaterThan(0)
  })
  it("should have loaded activity.csv from within same dir as this test", () => {
    expect(activity.length).toBeGreaterThan(0)
  })
  it("should have at least one non-header row in activity.csv", () => {
    expect(activity.length).toBeGreaterThan(1)
  })
  it("should have expected address column", () => {
    expect(result.likelyRealtyNameHeader?.name).toEqual("Category")
  })
  it("should have expected cost column", () => {
    expect(result.likelyAmountHeader?.name).toEqual("Amount")
  })
  it("should have expected date column", () => {
    expect(result.likelyDateHeader?.name).toEqual("Date (UTC)")
  })
})
