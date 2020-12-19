import React from "react"
import Accordion from "@material-ui/core/Accordion"
import { AccordionDetails, AccordionSummary } from "@material-ui/core"
import stylez from "../../../../styles/Common.module.css"
import Gv from "../../../grid/gv"
import EntitySelect from "../../../entity-view/entity-select"
import { ActivityMeta } from "../../../../entity/activity"
import InvoiceComposite from "../../../../entity/invoice-composite"

const InvoiceSelectAdjustments: React.FunctionComponent<{
  show: boolean
  entity: InvoiceComposite
}> = ({ show, entity: invoice }) => {
  return (
    <Accordion elevation={0} expanded={show}>
      <AccordionSummary className={stylez.zero} />
      <AccordionDetails>
        <Gv>
          <EntitySelect
            meta={ActivityMeta.create()}
            fields={["name", "costCents"]}
            entities={invoice.activities}
            onSave={() => undefined}
            isSaving={false}
            obscured={!show}
          />
        </Gv>
      </AccordionDetails>
    </Accordion>
  )
}

export default InvoiceSelectAdjustments
