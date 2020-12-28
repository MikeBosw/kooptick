import React, { MutableRefObject, useEffect, useRef, useState } from "react"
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
import ActivityBase, { ActivityBaseMeta } from "../../../../entity/activity-base"
import { useUpdateInvoice } from "../../../../lib/data/invoice-ops"
import uuid4 from "../../../../lib/uuid4"
import { useKooptian } from "../../../../lib/auth/auth-context"
import { be } from "../../../../lib/nulls"
import { useAlerts } from "../../../../lib/alerts/alerts-context"

const useStyles = makeStyles((theme: Theme) => ({
  h7: {
    fontSize: theme.typography.fontSize * 1.125,
    color: "rgba(0, 0, 0, 0.67)",
  },
}))

const newActivity = (meta: EntityMeta<ActivityComposite>): ActivityComposite => ({
  meta: meta,
  kind: "activityComposite",
  name: "",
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
  const nameRef: MutableRefObject<HTMLInputElement | undefined> = useRef<HTMLInputElement>()
  const [needsReset, setNeedsReset] = useState(false)
  const [needsSelect, setNeedsSelect] = useState(false)
  const kooptian = useKooptian()
  const { data: activityBasesUnfiltered, loading } = useActivityBases()
  const createActivityBase = useCreateActivityBase(kooptian)
  const updateInvoice = useUpdateInvoice()
  const [creatingActivity, setCreatingActivity] = useState(false)
  const { alerter } = useAlerts()
  const classes = useStyles()
  useLoadingEffect("invoice-select-activities", loading, [loading])
  useEffect(() => {
    if (show) {
      if (!needsReset) {
        return
      }
      setActivity(newActivity(meta))
      setActivityRendered(renderActivity(newActivity(meta)))
      nameRef.current?.focus()
      setNeedsReset(false)
    } else {
      setNeedsReset(true)
    }
  }, [show])
  useEffect(() => {
    if (!needsSelect) {
      return
    }
    const nameInput = nameRef.current
    if (nameInput) {
      nameInput.select()
    }
    setNeedsSelect(false)
  }, [needsSelect])
  const activityBases = activityBasesUnfiltered?.filter(
    (b) => !invoice.activities.find((a) => a.id === b.id)
  )
  console.log("activity bases:", activityBasesUnfiltered)

  const cancel = () => onCancel()
  const add = () => {
    async function getOrCreateBase() {
      const existing = activityBasesUnfiltered?.find(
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
      if (invoice.activities.find((a) => a.id === base.id)) {
        alerter.tellKooptian("You have already added that line item.")
        return false
      }
      await updateInvoice(invoice, {
        ...invoice,
        activities: invoice.activities.concat([{ ...activity, id: base.id }]),
      })
      return true
    }
    setCreatingActivity(true)
    doAdd()
      .then((v) => v && onCancel())
      .finally(() => setCreatingActivity(false))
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
                  <Typography className={classes.h7}>
                    {activity.name ? `Adding "${activity.name}"` : "Adding Line Item"}
                  </Typography>
                  <Gh right>
                    <ContainedTextButton
                      color={"secondary"}
                      onClick={add}
                      disabled={creatingActivity}
                    >
                      Save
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
                  nameRef={nameRef}
                />
                {(activityBases?.length || undefined) && (
                  <Gh>{"To reuse a past item, select it here."}</Gh>
                )}
                <EntitySelect
                  meta={ActivityBaseMeta.create()}
                  fields={["name", "costCents"]}
                  entities={activityBases || []}
                  onSave={(selections) => {
                    const activityBase: ActivityBase = be(selections[0])
                    const activityFields: {
                      [k in keyof ActivityComposite]?: ActivityComposite[k]
                    } = {
                      name: activityBase.name,
                      details: activityBase.details,
                      costCents: activityBase.costCents,
                    }
                    const newActivity = { ...activity, ...activityFields }
                    setActivity(newActivity)
                    setActivityRendered(renderActivity(newActivity))
                    const nameInput = nameRef.current
                    if (nameInput) {
                      nameInput.select()
                    }
                    setNeedsSelect(true)
                  }}
                  isSaving={false}
                  obscured={!show}
                  minimalist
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
