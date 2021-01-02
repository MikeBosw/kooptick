import React from "react"
import { entityMetaFactory } from "../../entity/entity"
import { RealtyCompositeMeta } from "../../entity/realty-composite"

const RealtyCompositeRenderMeta = entityMetaFactory(() =>
  RealtyCompositeMeta.builder()
    .withRender("name", (name) => {
      if (name.length >= 38) {
        return `${name.substring(0, 35)}...`
      }
      return name
    })
    .withRender("client", (client) => {
      if (!client) {
        return <b>Unspecified</b>
      }
      return `${client.firstName} ${client.lastName}`
    })
    .withRender("address", (address) => address.concise)
    .build()
)

export default RealtyCompositeRenderMeta
