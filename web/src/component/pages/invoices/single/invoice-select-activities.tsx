import React, { useState } from "react"
import Accordion from "@material-ui/core/Accordion"
import {
  AccordionDetails,
  AccordionSummary,
  Card,
  CardContent,
  Theme,
  Typography,
} from "@material-ui/core"
import stylez from "../../../../styles/Common.module.css"
import Gv from "../../../grid/gv"
import EntitySelect from "../../../entity-view/entity-select"
import ActivityComposite, {
  ActivityCompositeMeta,
  toBase,
} from "../../../../entity/activity-composite"
import InvoiceComposite from "../../../../entity/invoice-composite"
import { EntityMeta } from "../../../../entity/entity"
import Gh from "../../../grid/gh"
import ContainedTextButton from "../../../contained-text-button"

import { makeStyles } from "@material-ui/core/styles"
import ActivityEditor, { renderActivity } from "../../../activity-editor/activity-editor"
import { useActivityBases, useCreateActivityBase } from "../../../../lib/data/activity-ops"
import { useLoadingEffect } from "../../../../lib/loading/loading-context"
import ActivityBase from "../../../../entity/activityBase"
import { useUpdateInvoice } from "../../../../lib/data/invoice-ops"
import uuid4 from "../../../../lib/uuid4"
import { useKooptian } from "../../../../lib/auth/auth-context"

const useStyles = makeStyles((theme: Theme) => ({
  h7: {
    fontSize: theme.typography.fontSize * 1.125,
  },
}))

const newActivity = (meta: EntityMeta<ActivityComposite>): ActivityComposite => ({
  meta: meta,
  kind: "activityComposite",
  name: "New Line Item",
  details: "",
  happenedTs: new Date().getTime(),
  costCents: 1000,
  id: "<id>",
})

const InvoiceSelectActivities: React.FunctionComponent<{
  show: boolean
  onCancel: () => void
  entity: InvoiceComposite
}> = ({ show, entity: invoice, onCancel }) => {
  const meta = ActivityCompositeMeta.create()
  const [activity, setActivity] = useState(newActivity(meta))
  const [activityRendered, setActivityRendered] = useState(renderActivity(activity))
  const kooptian = useKooptian()
  const { data: activityBases, loading } = useActivityBases()
  const createActivityBase = useCreateActivityBase(kooptian)
  const updateInvoice = useUpdateInvoice()
  const [creatingActivity, setCreatingActivity] = useState(false)
  const classes = useStyles()
  useLoadingEffect("invoice-select-activities", loading, [loading])

  const cancel = () => onCancel()
  const add = () => {
    async function getOrCreateBase() {
      const existing = activityBases?.find(
        (a: ActivityBase) =>
          a.costCents === activity.costCents &&
          a.name === activity.name &&
          a.details === activity.details
      )
      if (existing) {
        console.log("will use existing activity base:", existing)
        return existing
      }
      console.log("no activity base exists with such attributes; will create:", activity)
      return await createActivityBase({ ...toBase(activity), id: uuid4() })
    }
    const doAdd = async () => {
      const base = await getOrCreateBase()
      await updateInvoice(invoice, {
        ...invoice,
        activities: invoice.activities.concat([{ ...activity, id: base.id }]),
      })
    }
    setCreatingActivity(true)
    doAdd().finally(() => setCreatingActivity(false))
  }

  return (
    <Accordion elevation={0} expanded={show}>
      <AccordionSummary className={stylez.zero} />
      <AccordionDetails>
        <Gv>
          <Gh>
            <Typography variant={"h6"} style={{ fontWeight: "normal" }}>
              What is the adjustment you would like to make?
            </Typography>
          </Gh>
          <Card variant={"outlined"} style={{ width: "100%" }}>
            <CardContent>
              <Gv spacious>
                <Gh spread>
                  <Typography className={classes.h7}>{activity.name}</Typography>
                  <Gh right>
                    <ContainedTextButton
                      color={"secondary"}
                      onClick={add}
                      disabled={creatingActivity}
                    >
                      Add
                    </ContainedTextButton>
                    <ContainedTextButton
                      color={"primary"}
                      onClick={cancel}
                      disabled={creatingActivity}
                    >
                      Cancel
                    </ContainedTextButton>
                  </Gh>
                </Gh>
                <span />
                <ActivityEditor
                  activity={activity}
                  setActivity={setActivity}
                  activityRendered={activityRendered}
                  setActivityRendered={setActivityRendered}
                />
                [TD: reuse past adjustments here]
                <EntitySelect
                  meta={meta}
                  fields={["name", "costCents"]}
                  entities={invoice.activities}
                  onSave={() => undefined}
                  isSaving={false}
                  obscured={!show}
                />
              </Gv>
            </CardContent>
          </Card>
        </Gv>
      </AccordionDetails>
    </Accordion>
  )
}

export default InvoiceSelectActivities
