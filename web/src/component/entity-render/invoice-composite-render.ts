import { meta } from "../../entity/entity"
import { InvoiceCompositeMeta } from "../../entity/invoice-composite"

const InvoiceCompositeRenderMeta = meta(InvoiceCompositeMeta)
  .withRender("client", (value) => value.name)
  .withRender("archived", (value) => (value ? "Yes" : "No"))
  .build()

export default InvoiceCompositeRenderMeta
