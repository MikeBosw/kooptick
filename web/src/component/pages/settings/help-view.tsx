import "react"
import { Card, CardContent, CardHeader, Typography } from "@mui/material"
import React from "react"
import Gv from "../../grid/gv"
import { KtLink } from "../../kt-link"

export const HelpView: React.FunctionComponent = () => {
  return (
    <Card>
      <CardHeader title={"Questions and Suggestions"} />
      <CardContent>
        <Gv spacious>
          <Typography variant={"body1"}>Don&apos;t hesitate to reach out! We respond 👋</Typography>
          <Typography variant={"body1"}>
            To book an info session with us directly:{" "}
            <KtLink href={"https://calendly.com/kooptick/onboarding"} newTab>
              calendly.com/kooptick/onboarding
            </KtLink>
            .
          </Typography>
          <Typography variant={"body1"}>
            Alternately, you can send us an email at{" "}
            <KtLink href={"mailto:help@kooptick.com"}>help@kooptick.com</KtLink>.
          </Typography>
        </Gv>
      </CardContent>
    </Card>
  )
}
