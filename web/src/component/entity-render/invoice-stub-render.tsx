import React from "react"
import { entityMetaFactory } from "../../entity/entity"
import { InvoiceStubMeta } from "../../entity/invoice-stub"
import { KtLink } from "../kt-link"
import moment from "moment"
import Arrays from "../../lib/arrays"

Arrays.extend()

const InvoiceStubRenderMeta = entityMetaFactory(() =>
  InvoiceStubMeta.builder()
    .withRender("name", (value, entity) => <KtLink href={`/invoices/${entity.id}`}>{value}</KtLink>)
    .withRender("client", (value) => (value.name || "").trim() || value.email)
    .withRender("archived", (value) => (value ? "Yes" : "No"))
    .withRender("date", (value) => moment(value).toDate().toLocaleDateString())
    .withRender("intendedStartOfBookings", (value) => moment(value).toDate().toLocaleDateString())
    .withRender("intendedEndOfBookings", (value) => moment(value).toDate().toLocaleDateString())
    .withRender("emails", (value) => {
      const sent = value
        .filter((e) => e.when_succeeded)
        .sort()
        .reverse()
        .first()
      if (!sent) {
        return "Not sent"
      }
      return `Sent on ${moment(sent.when_succeeded).toDate().toLocaleDateString()}`
    })
    .build()
)

export default InvoiceStubRenderMeta
