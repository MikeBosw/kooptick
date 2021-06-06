import Layout from "../component/layout"
import React from "react"
import Gv from "../component/grid/gv"
import { Card, CardContent, Typography } from "@material-ui/core"
import { toTitleCase } from "../lib/text/text"
import { makeStyles } from "@material-ui/core/styles"
import { POLICY_TEXT } from "../component/legal/pp"

const useStyles = makeStyles((theme) => ({
  linkTermsOfUse: {
    cursor: "pointer",
  },
  textPolicyParagraph: {
    marginBottom: theme.spacing(),
    textAlign: "justify",
    maxWidth: "100%",
  },
  textPolicyHeader: {
    marginBottom: theme.spacing(),
    marginTop: theme.spacing() * 2,
    textTransform: "uppercase",
  },
}))

const isTitle = (str: string): boolean => {
  if (str.match(/[.;]/)) {
    return false
  }
  if (str.startsWith("-")) {
    return false
  }
  return toTitleCase(str) === str
}

const Privacy: React.FunctionComponent = () => (
  <Layout restricted={false}>
    <PrivacyElement />
  </Layout>
)

export const PrivacyPolicy: React.FunctionComponent = () => {
  const classes = useStyles()
  return (
    <Gv spacious>
      {POLICY_TEXT.split("\n\n").map((paragraph, index) => {
        if (isTitle(paragraph)) {
          return (
            <Typography key={index} variant={"subtitle2"} className={classes.textPolicyHeader}>
              {paragraph}
            </Typography>
          )
        }
        return (
          <Typography key={index} variant={"body2"} className={classes.textPolicyParagraph}>
            {paragraph.replace("\n", " ")}
          </Typography>
        )
      })}
    </Gv>
  )
}

const PrivacyElement: React.FunctionComponent = () => {
  const classes = useStyles()
  return (
    <Card style={{ maxWidth: "85%", marginLeft: "auto", marginRight: "auto" }}>
      <CardContent>
        <Typography variant={"subtitle2"} className={classes.textPolicyHeader}>
          Privacy Policy
        </Typography>
        <PrivacyPolicy />
      </CardContent>
    </Card>
  )
}

export default Privacy
