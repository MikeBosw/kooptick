import React from "react"
import { Insist } from "../insist/insist"
import { useAuth } from "../../lib/auth/auth-context"
import { Typography } from "@mui/material"
import Gv from "../grid/gv"

export const Waitlist: React.FunctionComponent = () => {
  const { kooptian } = useAuth()
  return (
    <Insist open={!!kooptian?.waitlisted} title={"Your place has been reserved."}>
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
