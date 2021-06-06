import Layout from "../component/layout"
import React from "react"
import Gv from "../component/grid/gv"
import { Card, CardContent, Typography } from "@material-ui/core"
import { makeStyles } from "@material-ui/core/styles"
import { toTitleCase } from "../lib/text/text"
import Gh from "../component/grid/gh"
import { TERMS_OF_SERVICE } from "../component/legal/tos"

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
  return toTitleCase(str) === str
}

export const TermsOfService: React.FunctionComponent = () => {
  const classes = useStyles()
  return (
    <Gv spacious>
      {TERMS_OF_SERVICE.split("\n\n").map((paragraph, index) => {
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

const TermsElement: React.FunctionComponent = () => {
  return (
    <Gh>
      <Card style={{ maxWidth: "85%", marginLeft: "auto", marginRight: "auto" }}>
        <CardContent>
          <Typography variant={"h3"}>Terms of Service (&quot;Terms of Use&quot;)</Typography>
          <TermsOfService />
        </CardContent>
      </Card>
    </Gh>
  )
}

const Terms: React.FunctionComponent = () => (
  <Layout restricted={false}>
    <TermsElement />
  </Layout>
)

export default Terms
