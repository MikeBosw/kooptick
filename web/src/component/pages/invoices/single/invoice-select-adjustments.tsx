import React, { useState } from "react"
import Accordion from "@material-ui/core/Accordion"
import {
  AccordionDetails,
  AccordionSummary,
  Card,
  CardContent,
  Typography,
} from "@material-ui/core"
import stylez from "../../../../styles/Common.module.css"
import Gv from "../../../grid/gv"
import EntitySelect from "../../../entity-view/entity-select"
import Activity, { ActivityMeta } from "../../../../entity/activity"
import InvoiceComposite from "../../../../entity/invoice-composite"
import EntityViewSingle from "../../../entity-view/entity-view-single"
import { EntityMeta } from "../../../../entity/entity"
import Gh from "../../../grid/gh"
import ContainedTextButton from "../../../contained-text-button"

import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"

const useStyles = makeStyles((theme: Theme) => ({
  h7: {
    fontSize: theme.typography.fontSize * 1.125,
  },
}))

const newActivity = (meta: EntityMeta<Activity>): Activity => ({
  meta: meta,
  kind: "activity",
  name: "New Line Item",
  details: "",
  happenedTs: new Date().getTime(),
  costCents: 1000,
  id: "<id>",
})

const InvoiceSelectAdjustments: React.FunctionComponent<{
  show: boolean
  onCancel: () => void
  entity: InvoiceComposite
}> = ({ show, entity: invoice, onCancel }) => {
  const meta = ActivityMeta.create()
  const [activity, setActivity] = useState(newActivity(meta))
  const classes = useStyles()
  const cancel = () => onCancel()
  return (
    <Accordion elevation={0} expanded={show}>
      <AccordionSummary className={stylez.zero} />
      <AccordionDetails>
        <Gv>
          <Gh>
            <Typography variant={"h6"} style={{ fontWeight: "normal" }}>
              What adjustment would you like to make?
            </Typography>
          </Gh>
          <Card variant={"outlined"} style={{ width: "100%" }}>
            <CardContent>
              <Gv spacious>
                <Gh spread>
                  <Typography className={classes.h7}>{activity.name}</Typography>
                  <Gh right>
                    <ContainedTextButton color={"secondary"}>Add</ContainedTextButton>
                    <ContainedTextButton color={"primary"} onClick={cancel}>
                      Cancel
                    </ContainedTextButton>
                  </Gh>
                </Gh>
                <span />
                <EntityViewSingle
                  horizontal
                  useStream={() => ({ data: { invoice }, loading: false })}
                  getEntity={() => activity}
                  update={async (prev, next) => setActivity(next)}
                  fields={["name", "happenedTs", "costCents"]}
                  meta={meta}
                  embed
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

export default InvoiceSelectAdjustments
