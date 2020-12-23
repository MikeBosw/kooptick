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
import ActivityComposite, { ActivityCompositeMeta } from "../../../../entity/activity-composite"
import InvoiceComposite from "../../../../entity/invoice-composite"
import { EntityMeta } from "../../../../entity/entity"
import Gh from "../../../grid/gh"
import ContainedTextButton from "../../../contained-text-button"

import { makeStyles } from "@material-ui/core/styles"
import ActivityEditor, { renderActivity } from "../../../activity-editor/activity-editor"

const useStyles = makeStyles((theme: Theme) => ({
  h7: {
    fontSize: theme.typography.fontSize * 1.125,
  },
}))

const newActivity = (meta: EntityMeta<ActivityComposite>): ActivityComposite => ({
  meta: meta,
  kind: "activity",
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
  const classes = useStyles()
  const cancel = () => onCancel()
  const add = () => {
    console.log("pretending to add activity to invoice:", activity)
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
                    <ContainedTextButton color={"secondary"} onClick={add}>
                      Add
                    </ContainedTextButton>
                    <ContainedTextButton color={"primary"} onClick={cancel}>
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
