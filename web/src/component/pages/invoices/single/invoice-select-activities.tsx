import React, { MutableRefObject, useEffect, useRef, useState } from "react"
import Accordion from "@mui/material/Accordion"
import {
  AccordionDetails,
  AccordionSummary,
  Autocomplete,
  Card,
  CardContent,
  FormHelperText,
  LinearProgress,
  TextField,
  Typography,
} from "@mui/material"
import stylez from "../../../../styles/Common.module.css"
import Gv from "../../../grid/gv"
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
import { useRealtyStreamOfClient } from "../../../../lib/data/realty-ops"
import Realty from "../../../../entity/realty"
import Arrays from "../../../../lib/arrays"
import { useAlerts } from "../../../../lib/alerts/alerts-context"
import moment, { Moment } from "moment"
import { useDefaultInvoiceCurrency } from "../../../../lib/data/i18n-ops"

Arrays.extend()

const newInvoiceActivity = (
  range: { start: Moment | null; end: Moment | null },
  meta: EntityMeta<ActivityComposite>,
  realty: Realty
): ActivityComposite => ({
  meta: meta,
  kind: "activityComposite",
  name: "",
  details: "",
  happenedTs:
    !range.start || !range.end
      ? new Date().getTime()
      : range.start
        .clone()
        .add(range.end.diff(range.start, "milliseconds") / 2, "milliseconds")
        .startOf("day")
        .toDate()
        .getTime(),
  costCents: 5000,
  realty: realty,
  invoiceActivityId: uuid4(),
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
  const { data: currency } = useDefaultInvoiceCurrency()
  useEffect(() => {
    if (!currency) {
      return
    }
    if (show) {
      if (!needsReset) {
        return
      }
      if (!clientRealties?.first()) {
        return
      }
      const blank = newInvoiceActivity(
        { start: invoice.intendedStartOfBookings, end: invoice.intendedEndOfBookings },
        meta,
        be(clientRealties.first())
      )
      setRealtySelection(blank.realty)
      setActivity(blank)
      setActivityRendered(renderActivity(blank, currency))
      nameRef.current?.focus()
      setNeedsReset(false)
    } else {
      setNeedsReset(true)
    }
  }, [show, currency])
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
      if (activity.name.toLowerCase().match(/check-in|cancellation|cancelation/)) {
        try {
          const details = {
            when: activity.happenedTs,
            whenStr: `${moment(activity.happenedTs)}`,
            activity: activity.invoiceActivityId,
            invoice: invoice.id,
            client: invoice.client.id,
            clientName: invoice.client.name,
            realty: activity.realty.id,
            realtyName: activity.realty.name,
          }
          const type = activity.name.toLowerCase().match(/check-in/) ? "booking" : "cancellation"
          alerter.alertAdmin(
            `${kooptian.username} manually added ${type} for ` +
              `${invoice.client.name} at ${moment(details.when).toDate().toLocaleDateString()}`,
            "",
            details
          )
        } catch (ignored) {
          console.error("could not report manual addition of booking info")
        }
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
                      isOptionEqualToValue={(r) => r.id === realtySelection?.id}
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
                    {"Tip: if you owe the client, \"Client Owes\" can be negative."}
                  </FormHelperText>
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
