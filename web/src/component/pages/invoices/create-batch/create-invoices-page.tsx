import React from "react"
import { makeStyles } from "@material-ui/core/styles"
import Layout from "../../../layout"
import { Card, CardContent, CardHeader, Theme } from "@material-ui/core"

const styles = (theme: Theme) => ({
  createInvoicesCard: {
    width: theme.spacing() * 50,
  },
  selectDateRangeView: {},
})

const useStyles = makeStyles(styles)

const Example: React.FunctionComponent<{ property: string }> = ({ property, children }) => {
  const classes = useStyles()
  return (
    <Layout restricted={true}>
      <Card className={classes.createInvoicesCard}>
        <CardHeader title={"New Invoice Batch"} subheader={"What is the date range?"} />
        <CardContent className={classes.selectDateRangeView}></CardContent>
      </Card>
    </Layout>
  )
}

export default Example
