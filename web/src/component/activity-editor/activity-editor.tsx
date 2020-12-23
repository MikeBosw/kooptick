import React from "react"
import { makeStyles } from "@material-ui/core/styles"
import Activity from "../../entity/activity"
import Gh from "../grid/gh"
import { Theme } from "@material-ui/core"
import ActivityRenderMeta from "../entity-render/activity-render"
import {
  DateEntityFieldView,
  DollarEntityFieldView,
  TextEntityFieldView,
} from "../entity-view/entity-field-view-round-3"
import { EntityField, EntityRendered } from "../../entity/entity"
import { centsToDollarStringUnadorned } from "../../lib/money/money"

const styles = (theme: Theme) => ({
  layout: {},
  textFieldMutable: {},
  textFieldSmallerText: {
    fontSize: theme.typography.body2.fontSize,
  },
  textFieldDate: {
    width: theme.spacing() * 10,
  },
})

const useStyles = makeStyles(styles)

export const renderActivity = (activity: Activity): EntityRendered<Activity> => {
  const render = <F extends EntityField<Activity>>(
    field: F,
    render?: (v: Activity[F]) => string
  ) => {
    return render ? render(activity[field]) : `${activity[field]}`
  }
  return {
    costCents: render("costCents", centsToDollarStringUnadorned),
    happenedTs: render("happenedTs"),
    details: render("details"),
    name: render("name"),
  }
}

const ActivityEditor: React.FunctionComponent<{
  activity: Activity
  setActivity: (activity: Activity) => void
  activityRendered: EntityRendered<Activity>
  setActivityRendered: (activity: EntityRendered<Activity>) => void
}> = ({ activity, setActivity, activityRendered, setActivityRendered }) => {
  const meta = ActivityRenderMeta.create()

  return (
    <Gh>
      <TextEntityFieldView
        meta={meta.fields.name}
        value={activity.name}
        setValue={(name) => setActivity({ ...activity, name })}
        valueRendered={activityRendered.name}
        setValueRendered={(name) => setActivityRendered({ ...activityRendered, name })}
      />
      <DollarEntityFieldView
        meta={meta.fields.costCents}
        value={activity.costCents}
        valueRendered={activityRendered.costCents}
        setValue={(costCents) => setActivity({ ...activity, costCents })}
        setValueRendered={(costCents) => setActivityRendered({ ...activityRendered, costCents })}
      />
      <DateEntityFieldView
        meta={meta.fields.happenedTs}
        value={activity.happenedTs}
        setValue={(happenedTs) => {
          setActivity({ ...activity, happenedTs })
        }}
      />
    </Gh>
  )
}

export default ActivityEditor
