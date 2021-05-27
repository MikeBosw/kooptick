import React from "react"
import { entityMetaFactory } from "../../entity/entity"
import { InvoiceCompositeMeta } from "../../entity/invoice-composite"
import { KtLink } from "../kt-link"

const InvoiceCompositeRenderMeta = entityMetaFactory(() =>
  InvoiceCompositeMeta.builder()
    .withRender("name", (value, entity) => <KtLink href={`/invoices/${entity.id}`}>{value}</KtLink>)
    .withRender("client", (value) => value.name)
    .withRender("archived", (value) => (value ? "Yes" : "No"))
    .build()
)

export default InvoiceCompositeRenderMeta
