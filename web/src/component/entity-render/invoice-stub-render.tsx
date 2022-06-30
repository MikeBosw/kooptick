import React from "react"
import { entityMetaFactory } from "../../entity/entity"
import { InvoiceStubMeta } from "../../entity/invoice-stub"
import { KtLink } from "../kt-link"

const InvoiceStubRenderMeta = entityMetaFactory(() =>
  InvoiceStubMeta.builder()
    .withRender("name", (value, entity) => <KtLink href={`/invoices/${entity.id}`}>{value}</KtLink>)
    .withRender("client", (value) => value.name)
    .withRender("archived", (value) => (value ? "Yes" : "No"))
    .build()
)

export default InvoiceStubRenderMeta
