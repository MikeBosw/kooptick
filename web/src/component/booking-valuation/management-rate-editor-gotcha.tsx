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
    fontSize: theme.typography.pxToRem(16),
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
  const vendorManagementRate = client.vendorManagementRate
  const managementRate =
    vendorManagementRate === undefined ? prefs.clients.managementRate : vendorManagementRate
  return (
    <span>
      <Announce
        open={showManagementRateExplanation}
        onClose={() => setShowManagementRateExplanation(false)}
        title={"Management Rate from Hostfully"}
      >
        <span className={classes.announcementText}>
          <Gv>
            <Gh left>
              <span>
                {"To edit this, you'll need to go to Hostfully and set the "}
                <b>Commission Rate</b>.
              </span>
            </Gh>
            <span />
            <span />
            <Gh left>
              Then you can load your change here using the <Sync color={"secondary"} /> (refresh)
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
