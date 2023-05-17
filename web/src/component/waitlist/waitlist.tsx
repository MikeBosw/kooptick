import React from "react"
import { Insist } from "../insist/insist"
import { Typography } from "@mui/material"
import Gv from "../grid/gv"
import { useKooptianAttributes } from "../../lib/data/kooptian-ops"

export const Waitlist: React.FunctionComponent = () => {
  const { data: attributes } = useKooptianAttributes()
  return (
    <Insist open={!!attributes?.waitlisted} title={"Your place has been reserved."}>
      <Gv spacious>
        <Typography>Sorry, there are too many sign-ups right now!</Typography>
        <Typography>Integrations are on a first-come, first-served basis.</Typography>
        <Typography>
          You will receive an email with an estimation of the wait time remaining.
        </Typography>
      </Gv>
    </Insist>
  )
}
