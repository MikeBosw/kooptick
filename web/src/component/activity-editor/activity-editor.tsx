import React, { useState } from "react"
import { makeStyles } from "@material-ui/core/styles"
import Activity from "../../entity/activity"
import Gh from "../grid/gh"
import EntityFieldViewInMem from "../entity-view/entity-field-view-in-mem"
import ActivityRenderMeta from "../entity-render/activity-render"

const styles = () => ({
  layout: {},
})

const useStyles = makeStyles(styles)

const ActivityEditor: React.FunctionComponent<{
  activity: Activity
  setActivity: (activity: Activity) => void
}> = ({ activity }) => {
  const classes = useStyles()

  const [happenedTs, setHappenedTs] = useState(activity.happenedTs)
  const [happenedTsDisplay, setHappenedTsDisplay] = useState(activity.happenedTs)

  return <Gh>fawk</Gh>
}

export default ActivityEditor
