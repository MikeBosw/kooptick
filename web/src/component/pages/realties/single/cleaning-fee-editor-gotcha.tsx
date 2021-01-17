import Gv from "../../../grid/gv"
import Gh from "../../../grid/gh"
import { Edit, Sync } from "@material-ui/icons"
import Announce from "../../../announce/announce"

import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"
import { useKooptianPrefs } from "../../../../lib/data/kooptian-ops"
import TextFieldAsLabel from "../../../text-field-as-label"
import ContainedIconButton from "../../../contained-icon-button"
import React, { FunctionComponent, useState } from "react"
import Realty from "../../../../entity/realty"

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

const CleaningFeeEditorGotcha: FunctionComponent<{ realty: Realty }> = ({ realty }) => {
  const classes = useStyles()
  const { data: prefs } = useKooptianPrefs()
  const [showCleaningFeeExplanation, setShowCleaningFeeExplanation] = useState(false)

  if (!prefs) {
    return <span />
  }
  const cleaningFeeCents = realty.vendorCleaningFeeCents || prefs.realties.cleaningFeeCents
  return (
    <span>
      <Announce
        open={showCleaningFeeExplanation}
        onClose={() => setShowCleaningFeeExplanation(false)}
        title={"Edit Management Rate"}
      >
        <span className={classes.announcementText}>
          <Gv>
            <Gh left>{"First, update this property's Cleaning Fee using Hostfully."}</Gh>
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
          value={cleaningFeeCents === undefined ? "Unspecified" : `$${cleaningFeeCents / 100}`}
          label={"Cleaning Fee"}
        />
        <ContainedIconButton
          color={"secondary"}
          onClick={() => {
            setShowCleaningFeeExplanation(true)
          }}
          wee
        >
          <Edit fontSize={"small"} />
        </ContainedIconButton>
      </Gh>
    </span>
  )
}

export default CleaningFeeEditorGotcha
