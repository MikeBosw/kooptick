import React, { MutableRefObject } from "react"
import { makeStyles } from "@material-ui/core/styles"
import ActivityComposite from "../../entity/activity-composite"
import Gh from "../grid/gh"
import { Theme } from "@material-ui/core"
import ActivityCompositeRenderMeta from "../entity-render/activity-composite-render"
import {
  DateEntityFieldView,
  DollarEntityFieldView,
  TextEntityFieldView,
} from "../entity-view/entity-field-view-round-3"
import { EntityField, EntityRendered } from "../../entity/entity"
import { centsToDollarStringUnadorned } from "../../lib/money/money"
import { be } from "../../lib/nulls"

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

export const renderActivity = (activity: ActivityComposite): EntityRendered<ActivityComposite> => {
  const render = <F extends EntityField<ActivityComposite>>(
    field: F,
    render?: (v: ActivityComposite[F]) => string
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
  activity: ActivityComposite
  setActivity: (activity: ActivityComposite) => void
  activityRendered: EntityRendered<ActivityComposite>
  setActivityRendered: (activity: EntityRendered<ActivityComposite>) => void
  nameRef: MutableRefObject<HTMLInputElement | undefined>
}> = ({ activity, setActivity, activityRendered, setActivityRendered, nameRef }) => {
  const meta = ActivityCompositeRenderMeta.create()

  return (
    <Gh>
      <TextEntityFieldView
        meta={meta.fields.name}
        value={activity.name}
        // we ban double quotation marks because we're using them to refer to this value in the
        // activity selector, which reads: Adding "Name of Activity"
        setValue={(name) => setActivity({ ...activity, name: name.replaceAll("\"", "") })}
        valueRendered={be(activityRendered.name)}
        setValueRendered={(name) =>
          setActivityRendered({ ...activityRendered, name: name.replaceAll("\"", "") })
        }
        inputRef={nameRef}
      />
      <DollarEntityFieldView
        meta={meta.fields.costCents}
        value={activity.costCents}
        valueRendered={be(activityRendered.costCents)}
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
