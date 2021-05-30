import React, { useState } from "react"
import InvoiceComposite from "../../../../entity/invoice-composite"
import Gv from "../../../grid/gv"
import { Typography } from "@material-ui/core"
import EntityView from "../../../entity-view/entity-view"
import ActivityComposite from "../../../../entity/activity-composite"

import { makeStyles, Theme } from "@material-ui/core/styles"
import { useUpdateInvoice } from "../../../../lib/data/invoice-ops"
import Gh from "../../../grid/gh"
import ActivityCompositeRenderMeta from "../../../entity-render/activity-composite-render"

const useStyles = makeStyles((theme: Theme) => ({
  heightOmitted: {},
  fullWidth: { width: "100%" },
  activityTableContainer: {
    width: "100%",
    maxWidth: theme.spacing() * 70,
  },
}))

export const InvoiceViewActivities: React.FunctionComponent<{
  entity: InvoiceComposite
  disabled?: boolean
  setIsUpdating: (b: boolean) => void
}> = ({ entity: invoice, disabled, setIsUpdating }) => {
  const classes = useStyles()
  const updateInvoice = useUpdateInvoice()
  const [isUpdating, setIsUpdatingLocal] = useState(false)
  const onDeleteClick = (activity: ActivityComposite) => {
    setIsUpdatingLocal(true)
    setIsUpdating(true)
    updateInvoice(
      { ...invoice },
      {
        ...invoice,
        activities: invoice.activities.filter(
          (a) => a.invoiceActivityId !== activity.invoiceActivityId
        ),
      }
    ).finally(() => {
      setIsUpdatingLocal(false)
      setIsUpdating(false)
    })
  }
  return (
    <Gv>
      {invoice.activities.length === 0 ? (
        <Typography>No other items.</Typography>
      ) : (
        <Gh>
          <div
            className={classes.activityTableContainer}
            style={
              disabled && invoice.activities.length
                ? {
                  opacity: 0.5,
                  pointerEvents: "none",
                }
                : {}
            }
          >
            <EntityView
              className={classes.fullWidth}
              embed
              untitled
              fields={["name", "costCents", "happenedTs"]}
              meta={ActivityCompositeRenderMeta.builder()
                .withKey((a) => `${a.invoiceActivityId}`)
                .build()}
              useStream={() => ({ data: { invoice }, loading: false })}
              getEntities={(data) => data.invoice.activities}
              tableProps={{
                tableBodyClass: classes.heightOmitted,
                dense: true,
                onDeleteClick,
                actionsDisabled: isUpdating,
                onRowClick: () => undefined,
              }}
            />
          </div>
        </Gh>
      )}
      <Typography variant={"caption"}>
        This is where you can add one-off adjustments like laundry, repairs, etc.
      </Typography>
    </Gv>
  )
}
