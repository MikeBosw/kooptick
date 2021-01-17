import Gv from "../grid/gv"
import Gh from "../grid/gh"
import { Edit, Sync } from "@material-ui/icons"
import Announce from "../announce/announce"
import React, { useState } from "react"

import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"
import Client from "../../entity/client"
import { useKooptianPrefs } from "../../lib/data/kooptian-ops"
import TextFieldAsLabel from "../text-field-as-label"
import ContainedIconButton from "../contained-icon-button"

const useStyles = makeStyles((theme: Theme) => ({
  announcementText: {
    fontSize: theme.typography.pxToRem(18),
    color: theme.palette.text.secondary,
  },
  announcementHelperText: {
    color: theme.palette.text.primary,
    fontSize: theme.typography.body2.fontSize,
  },
}))

const ManagementRateEditorGotcha: React.FunctionComponent<{ client: Client }> = ({ client }) => {
  const classes = useStyles()
  const { data: prefs } = useKooptianPrefs()
  const [showManagementRateExplanation, setShowManagementRateExplanation] = useState(false)

  if (!prefs) {
    return <span />
  }
  const managementRate = client.vendorManagementRate || prefs.clients.managementRate
  return (
    <span>
      <Announce
        open={showManagementRateExplanation}
        onClose={() => setShowManagementRateExplanation(false)}
        title={"Edit Management Rate"}
      >
        <span className={classes.announcementText}>
          <Gv>
            <Gh left>{"First, update this client's Commission Rate using Hostfully."}</Gh>
            <span />
            <span />
            <Gh left>
              You can load your latest Hostfully settings using the <Sync color={"secondary"} />{" "}
              button.
            </Gh>
          </Gv>
        </span>
      </Announce>
      <Gh squish left>
        <TextFieldAsLabel
          value={managementRate === undefined ? "Unspecified" : `${managementRate * 100}%`}
          label={"Management Rate"}
        />
        <ContainedIconButton
          color={"secondary"}
          onClick={() => {
            setShowManagementRateExplanation(true)
          }}
          wee
        >
          <Edit fontSize={"small"} />
        </ContainedIconButton>
      </Gh>
    </span>
  )
}
export default ManagementRateEditorGotcha
