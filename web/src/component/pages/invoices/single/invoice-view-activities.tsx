import React from "react"
import InvoiceComposite from "../../../../entity/invoice-composite"
import Gv from "../../../grid/gv"
import { Typography } from "@material-ui/core"
import EntityView from "../../../entity-view/entity-view"
import { ActivityMeta } from "../../../../entity/activity-composite"

export const InvoiceViewActivities: React.FunctionComponent<{ entity: InvoiceComposite }> = ({
  entity,
}) => {
  return (
    <Gv left>
      <Typography>
        {entity.activities.length === 0 ? (
          "No other items."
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
          This is where you can add one-off adjustments like laundry, repairs, etc.
        </Typography>
      )}
    </Gv>
  )
}
