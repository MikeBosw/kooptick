import React, { MutableRefObject, useEffect, useRef, useState } from "react"
import Accordion from "@material-ui/core/Accordion"
import {
  AccordionDetails,
  AccordionSummary,
  Card,
  CardContent,
  FormHelperText,
  LinearProgress,
  TextField,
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
import { EntityMeta, EntityRendered } from "../../../../entity/entity"
import Gh from "../../../grid/gh"
import ContainedTextButton from "../../../contained-text-button"
import ActivityEditor, { renderActivity } from "../../../activity-editor/activity-editor"
import { useActivityBases, useCreateActivityBase } from "../../../../lib/data/activity-ops"
import ActivityBase, { ActivityBaseMeta } from "../../../../entity/activity-base"
import { useUpdateInvoice } from "../../../../lib/data/invoice-ops"
import uuid4 from "../../../../lib/uuid4"
import { useKooptian } from "../../../../lib/auth/auth-context"
import { be } from "../../../../lib/nulls"
import { useAlerts } from "../../../../lib/alerts/alerts-context"
import { useRealtyStreamOfClient } from "../../../../lib/data/realty-ops"
import Realty from "../../../../entity/realty"
import Arrays from "../../../../lib/arrays"
import { Autocomplete } from "@material-ui/lab"

Arrays.extend()

const newActivity = (
  meta: EntityMeta<ActivityComposite>,
  realties: ReadonlyArray<Realty>
): ActivityComposite => ({
  meta: meta,
  kind: "activityComposite",
  name: "",
  details: "",
  happenedTs: new Date().getTime(),
  costCents: 5000,
  realty: be(realties.first()),
  id: "<id>",
})

const InvoiceSelectActivities: React.FunctionComponent<{
  show: boolean
  onCancel: () => void
  entity: InvoiceComposite
}> = ({ show, entity: invoice, onCancel }) => {
  const meta = ActivityCompositeMeta.create()
  // we do want the latest realties when we're selecting activities to add.
  const { data: realties } = useRealtyStreamOfClient("FOR_SELECTING_NEW_BOOKINGS")(invoice.client)
  const clientRealties = realties?.realties
    .filter((r) => r.client?.id === invoice.client.id)
    .map((r) => r.realty)
  const [activity, setActivity] = useState<ActivityComposite>()
  const [activityRendered, setActivityRendered] = useState<EntityRendered<ActivityComposite>>()
  const nameRef: MutableRefObject<HTMLInputElement | undefined> = useRef<HTMLInputElement>()
  const [needsReset, setNeedsReset] = useState(true)
  const [needsSelect, setNeedsSelect] = useState(false)
  const kooptian = useKooptian()
  const { data: activityBasesUnfiltered } = useActivityBases()
  const createActivityBase = useCreateActivityBase(kooptian)
  const updateInvoice = useUpdateInvoice()
  const [creatingActivity, setCreatingActivity] = useState(false)
  const [realtySelection, setRealtySelection] = useState<Realty>()
  const { alerter } = useAlerts()
  useEffect(() => {
    if (show) {
      if (!needsReset) {
        return
      }
      if (!clientRealties) {
        return
      }
      const blank = newActivity(meta, clientRealties)
      setRealtySelection(blank.realty)
      setActivity(blank)
      setActivityRendered(renderActivity(blank))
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

  if (!realties || !activity || !activityRendered || !clientRealties) {
    console.log("invoice-select-activities not ready; 1 or more of these are falsey:", {
      realties,
      activity,
      activityRendered,
      clientRealties,
    })
  }
  const activityBaseMeta = ActivityBaseMeta.create()
  const activityBases = activityBasesUnfiltered?.filter(
    (b) => !invoice.activities.find((a) => a.id === b.id && a.realty.id === realtySelection?.id)
  )
  const cancel = () => onCancel()
  const add = () => {
    if (!activity || !realtySelection) {
      return
    }
    const getOrCreateBase = async () => {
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
      return await createActivityBase({ ...toBase(activity, activityBaseMeta), id: uuid4() })
    }
    const doAdd = async () => {
      const base = await getOrCreateBase()
      if (invoice.activities.find((a) => a.id === base.id && a.realty.id === realtySelection.id)) {
        alerter.tellKooptian("You have already added that line item.")
        return false
      }
      await updateInvoice(invoice, {
        ...invoice,
        activities: invoice.activities.concat([
          { ...activity, realty: realtySelection, id: base.id },
        ]),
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
          <Card variant={"outlined"} style={{ width: "100%" }}>
            <CardContent>
              {!realties || !activity || !activityRendered || !clientRealties ? (
                <Gv spacious>
                  <LinearProgress variant="indeterminate" />
                </Gv>
              ) : (
                <Gv spacious>
                  {clientRealties.length && (
                    <Autocomplete
                      renderInput={(props) => (
                        <TextField {...props} label={"Property"} variant={"outlined"} />
                      )}
                      options={[...clientRealties]}
                      getOptionLabel={(r) => r.name}
                      getOptionSelected={(r) => r.id === realtySelection?.id}
                      blurOnSelect
                      value={realtySelection || clientRealties.first()}
                      onChange={(_, value) => setRealtySelection(value)}
                      disableClearable
                    />
                  )}
                  <Gh spread>
                    <Typography variant={"h6"} style={{ fontWeight: "normal" }}>
                      {activity.name ? `Adding "${activity.name}"` : "Add Line Item"}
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
                  <FormHelperText>
                    {"Tip: the \"Client Owes\" amount can be negative."}
                  </FormHelperText>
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
              )}
            </CardContent>
          </Card>
        </Gv>
      </AccordionDetails>
    </Accordion>
  )
}

export default InvoiceSelectActivities
