import React from "react"
import Accordion from "@material-ui/core/Accordion"
import { AccordionDetails, AccordionSummary } from "@material-ui/core"
import stylez from "../../../../styles/Common.module.css"
import Gv from "../../../grid/gv"

const InvoiceSelectAdjustments: React.FunctionComponent<{
  show: boolean
  invoiceId: string
}> = ({ show, invoiceId }) => {
  return (
    <Accordion elevation={0} expanded={show}>
      <AccordionSummary className={stylez.zero} />
      <AccordionDetails>
        <Gv>...adjustments for invoice {invoiceId} go here...</Gv>
      </AccordionDetails>
    </Accordion>
  )
}

export default InvoiceSelectAdjustments
