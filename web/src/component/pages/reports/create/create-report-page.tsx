import React from "react"
import { makeStyles } from "@material-ui/core/styles"
import Gv from "../../../grid/gv"
import Layout from "../../../layout"

const styles = () => ({
  layout: {},
})

const useStyles = makeStyles(styles)

const CreateReportPage: React.FunctionComponent<{ property: string }> = ({
  property,
  children,
}) => {
  const classes = useStyles()
  return (
    <Layout restricted={true}>
      <Gv>
        <span className={classes.layout}>
          <div>{property}</div>
          <div>{children}</div>
        </span>
      </Gv>
    </Layout>
  )
}

export default CreateReportPage
