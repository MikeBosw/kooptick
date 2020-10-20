import React from "react"
import InvoiceComposite from "../../../../entity/invoice-composite"
import Gv from "../../../grid/gv"
import { Typography } from "@material-ui/core"

export const InvoiceViewActivities: React.FunctionComponent<{ entity: InvoiceComposite }> = ({
  entity,
}) => {
  return (
    <Gv left>
      <Typography>
        {entity.activities.length === 0 ? "No activities selected yet." : "...activities go here"}
      </Typography>
      {entity.activities.length === 0 && (
        <Typography variant={"caption"}>
          This is where you can add one-offs like laundry, repairs, etc.
        </Typography>
      )}
    </Gv>
  )
}
