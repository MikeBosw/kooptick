import React from "react"
import InvoiceComposite from "../../../../entity/invoice-composite"
import Gv from "../../../grid/gv"
import { Typography } from "@material-ui/core"
import EntityView from "../../../entity-view/entity-view"
import { ActivityMeta } from "../../../../entity/activity"

export const InvoiceViewAdjustments: React.FunctionComponent<{ entity: InvoiceComposite }> = ({
  entity,
}) => {
  return (
    <Gv left>
      <Typography>
        {entity.activities.length === 0 ? (
          "No adjustments selected yet."
        ) : (
          <EntityView
            fields={["name", "details", "costCents", "happenedTs"]}
            meta={ActivityMeta.create()}
            useStream={() => ({ data: { entity }, loading: false })}
            getEntities={(data) => data.entity.activities}
          />
        )}
      </Typography>
      {entity.activities.length === 0 && (
        <Typography variant={"caption"}>
          This is where you can add one-offs like laundry, repairs, etc.
        </Typography>
      )}
    </Gv>
  )
}
