import React, { useState } from "react"
import InvoiceComposite from "../../../../entity/invoice-composite"
import Gv from "../../../grid/gv"
import { Typography } from "@mui/material"
import EntityView from "../../../entity-view/entity-view"
import ActivityComposite, { toBase } from "../../../../entity/activity-composite"

import { Theme } from "@mui/material/styles"
import makeStyles from "@mui/styles/makeStyles"
import { useUpdateInvoice } from "../../../../lib/data/invoice-ops"
import Gh from "../../../grid/gh"
import ActivityCompositeRenderMeta from "../../../entity-render/activity-composite-render"
import TextFieldWithActions from "../../../text-field-with-actions/text-field-with-actions"
import { centsToMoneyStringUnadorned, moneyStringToCents } from "../../../../lib/money/money"
import { useKooptian } from "../../../../lib/auth/auth-context"
import { useActivityBases, useCreateActivityBase } from "../../../../lib/data/activity-ops"
import ActivityBase, { ActivityBaseMeta } from "../../../../entity/activity-base"
import uuid4 from "../../../../lib/uuid4"
import { useDefaultInvoiceCurrency } from "../../../../lib/data/i18n-ops"

const useStyles = makeStyles((theme: Theme) => ({
  heightOmitted: {},
  fullWidth: { width: "100%" },
  activityTableContainer: {
    width: "100%",
    maxWidth: theme.spacing(90),
    marginLeft: theme.spacing(0.375),
  },
  editableCentsField: { width: "15em", maxHeight: "4em" },
  editableNameField: { width: "22em", maxHeight: "4em" },
}))

export const InvoiceViewActivities: React.FunctionComponent<{
  entity: InvoiceComposite
  disabled?: boolean
  setIsUpdating: (b: boolean) => void
}> = ({ entity: invoice, disabled, setIsUpdating }) => {
  const classes = useStyles()
  const { data: currency } = useDefaultInvoiceCurrency()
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
  async function onSaveField<T extends keyof ActivityBase>(
    value: ActivityBase[T],
    fieldName: T,
    activity: ActivityComposite
  ) {
    setIsUpdatingLocal(true)
    setIsUpdating(true)
    const getUpdatedActivityBase = async (): Promise<ActivityBase> => {
      const desiredActivityData = { ...activity, [fieldName]: value }
      const identicalActivity = activityBasesUnfiltered?.find((someActivity: ActivityBase) =>
        Object.entries(desiredActivityData)
          .filter(
            ([key]) => key === "costCents" || key === "id" || key === "name" || key === fieldName
          )
          .every(([key, val]) => {
            return someActivity[key as keyof ActivityBase] === val
          })
      )
      if (identicalActivity) {
        console.log(
          "found existing activity with the appropriate fields, will reuse it instead of brand new",
          { identicalActivity }
        )
        return identicalActivity
      }
      return await createActivityBase({
        ...toBase({ ...activity, [fieldName]: value }, ActivityBaseMeta.create()),
        id: uuid4(),
      })
    }
    const updatedActivityBase = await getUpdatedActivityBase()
    const updatedActivity: ActivityComposite = {
      ...activity,
      [fieldName]: value,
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
  const onSaveName = async (name: string, activity: ActivityComposite) => {
    return await onSaveField(name, "name", activity)
  }
  const onSaveFee = async (fee: number, activity: ActivityComposite) => {
    return await onSaveField(fee, "costCents", activity)
  }
  if (!currency) {
    return <span />
  }
  return (
    <div>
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
                  .withRender("name", (value, entity) => (
                    <TextFieldWithActions
                      context={entity}
                      defaultValue={value}
                      disabled={isUpdating || loading}
                      onSave={async (valueUnrendered, context) =>
                        onSaveName(valueUnrendered, context)
                      }
                      weeButtons
                      className={classes.editableNameField}
                      showErrorsAsPopUp
                      textFieldProps={{ width: 23 }}
                    />
                  ))
                  .withRender("costCents", (value, entity) => (
                    <TextFieldWithActions
                      context={entity}
                      defaultValue={value.toString()}
                      render={{
                        allowInput: (s) => !Number.isNaN(s),
                        renderingToValue: (s) => moneyStringToCents(currency, s).toString(),
                        valueToRendering: (s) =>
                          centsToMoneyStringUnadorned(currency, Number.parseFloat(s)),
                      }}
                      disabled={isUpdating || loading}
                      onSave={async (valueUnrendered, context) =>
                        onSaveFee(Number.parseInt(valueUnrendered), context)
                      }
                      textFieldProps={{ numeric: true, adornWithCurrency: true }}
                      weeButtons
                      className={classes.editableCentsField}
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
                  onRowClick: (a) => console.log(a),
                }}
              />
            </div>
          </Gh>
        )}
        <Typography variant={"caption"}>
          This is where you can add one-off adjustments like laundry, repairs, etc.
        </Typography>
      </Gv>
    </div>
  )
}
