import Gv from "../../../grid/gv"
import Gh from "../../../grid/gh"
import { Edit } from "@mui/icons-material"
import Announce from "../../../announce/announce"

import makeStyles from "@mui/styles/makeStyles"
import { Theme } from "@mui/material"
import { useKooptianPrefs } from "../../../../lib/data/kooptian-ops"
import TextFieldAsLabel from "../../../text-field-as-label"
import ContainedIconButton from "../../../contained-icon-button"
import React, { FunctionComponent, useState } from "react"
import Realty from "../../../../entity/realty"
import { formatCents } from "../../../../lib/money/currency"
import { useDefaultInvoiceCurrency } from "../../../../lib/data/i18n-ops"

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

const CleaningFeeEditorGotcha: FunctionComponent<{ realty: Realty }> = ({ realty }) => {
  const classes = useStyles()
  const { data: prefs } = useKooptianPrefs()
  const { data: currency } = useDefaultInvoiceCurrency()
  const [showCleaningFeeExplanation, setShowCleaningFeeExplanation] = useState(false)

  if (!prefs || !currency) {
    return <span />
  }
  const cleaningFeeCents = realty.vendorCleaningFeeCents || prefs.realties.cleaningFeeCents
  return (
    <span>
      <Announce
        open={showCleaningFeeExplanation}
        onClose={() => setShowCleaningFeeExplanation(false)}
        title={"Cleaning Fee from Hostfully"}
      >
        <span className={classes.announcementText}>
          <Gv>
            <Gh left>{"To edit the Cleaning Fee, you'll need to set it in Hostfully."}</Gh>
            <span />
            <span />
            <Gh left>Then you can load your change using the Refresh button in Kooptick.</Gh>
          </Gv>
        </span>
      </Announce>
      <Gh squish left>
        <TextFieldAsLabel
          value={
            cleaningFeeCents === undefined ? "Unspecified" : formatCents(currency, cleaningFeeCents)
          }
          label={"Cleaning Fee"}
        />
        <ContainedIconButton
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
