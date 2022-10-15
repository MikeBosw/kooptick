import React, { useState } from "react"
import InvoiceComposite from "../../../../entity/invoice-composite"
import Gv from "../../../grid/gv"
import { Typography } from "@material-ui/core"
import EntityView from "../../../entity-view/entity-view"
import ActivityComposite, { toBase } from "../../../../entity/activity-composite"

import { makeStyles, Theme } from "@material-ui/core/styles"
import { useUpdateInvoice } from "../../../../lib/data/invoice-ops"
import Gh from "../../../grid/gh"
import ActivityCompositeRenderMeta from "../../../entity-render/activity-composite-render"
import TextFieldWithActions from "../../../text-field-with-actions/text-field-with-actions"
import { centsToDollarStringUnadorned, dollarStringToCents } from "../../../../lib/money/money"
import { useKooptian } from "../../../../lib/auth/auth-context"
import { useActivityBases, useCreateActivityBase } from "../../../../lib/data/activity-ops"
import ActivityBase, { ActivityBaseMeta } from "../../../../entity/activity-base"
import uuid4 from "../../../../lib/uuid4"

const useStyles = makeStyles((theme: Theme) => ({
  heightOmitted: {},
  fullWidth: { width: "100%" },
  activityTableContainer: {
    width: "100%",
    maxWidth: theme.spacing() * 70,
  },
  editableCentsField: { width: "15em", maxHeight: "4em" },
}))

export const InvoiceViewActivities: React.FunctionComponent<{
  entity: InvoiceComposite
  disabled?: boolean
  setIsUpdating: (b: boolean) => void
}> = ({ entity: invoice, disabled, setIsUpdating }) => {
  const classes = useStyles()
  const updateInvoice = useUpdateInvoice()
  const [isUpdating, setIsUpdatingLocal] = useState(false)
  const kooptian = useKooptian()
  const { data: activityBasesUnfiltered, loading } = useActivityBases()
  const createActivityBase = useCreateActivityBase(kooptian)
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
  const onSaveFee = async (fee: number, activity: ActivityComposite) => {
    setIsUpdatingLocal(true)
    setIsUpdating(true)
    const getUpdatedActivityBase = async (): Promise<ActivityBase> => {
      const identicalActivity = activityBasesUnfiltered?.find(
        (a: ActivityBase) =>
          a.costCents === fee && a.name === activity.name && a.details === activity.details
      )
      if (identicalActivity) {
        console.log("will use existing activity base:", identicalActivity)
        return identicalActivity
      }
      console.log(
        `no activity base exists with such attributes; will create copy, with fee ${fee}:`,
        activity
      )
      const newBase = await createActivityBase({
        ...toBase({ ...activity, costCents: fee }, ActivityBaseMeta.create()),
        id: uuid4(),
      })
      console.log("created:", newBase)
      return newBase
    }
    const updatedActivityBase = await getUpdatedActivityBase()
    const updatedActivity: ActivityComposite = {
      ...activity,
      costCents: updatedActivityBase.costCents,
      id: updatedActivityBase.id,
    }
    console.log("will update an activity of this invoice from", activity, "to", updatedActivity)
    try {
      // if an error is thrown here, the save will be cancelled and the message will be displayed.
      await updateInvoice(
        { ...invoice },
        {
          ...invoice,
          activities: invoice.activities.map((a) => {
            if (a.invoiceActivityId === activity.invoiceActivityId) {
              console.log("replacing", a, "with", updatedActivity)
              return updatedActivity
            } else {
              return a
            }
          }),
        }
      )
    } finally {
      setIsUpdatingLocal(false)
      setIsUpdating(false)
    }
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
                .withHeader("costCents", () => ({
                  value: <span>Client Owes</span>,
                  display: { align: "left" },
                }))
                .withRender("costCents", (value, entity) => (
                  <TextFieldWithActions
                    defaultValue={value.toString()}
                    render={{
                      allowInput: (s) => !Number.isNaN(s),
                      renderingToValue: (s) => dollarStringToCents(s).toString(),
                      valueToRendering: (s) => centsToDollarStringUnadorned(Number.parseFloat(s)),
                    }}
                    disabled={isUpdating || loading}
                    onSave={async (valueUnrendered, context) =>
                      onSaveFee(Number.parseInt(valueUnrendered), context)
                    }
                    textFieldProps={{ numeric: true, adornWithDollar: true }}
                    weeButtons
                    className={classes.editableCentsField}
                    context={entity}
                    showErrorsAsPopUp
                  />
                ))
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
