import React from "react"
import Layout from "../../layout"
import { Env } from "../../../lib/env/env"
import { AUTH0_BYPASS } from "../../../lib/auth/auth-dev"
import { Card, CardContent, Typography } from "@mui/material"
import Gv from "../../grid/gv"

const CustomizeBookingsPage: React.FunctionComponent = () => {
  if (!Env.dev && !AUTH0_BYPASS) {
    return <div />
  }

  const isPlural = new Date().getTime() > 1

  return (
    <Layout restricted={true}>
      <Card title={"Customize Bookings"}>
        <CardContent>
          <Gv>
            <Typography variant={"body1"}>
              {`Please specify how often to send invoices to ${
                isPlural ? "each of these" : "this"
              } guest${isPlural ? "s" : ""}.`}
            </Typography>
          </Gv>
        </CardContent>
      </Card>
    </Layout>
  )
}

export default CustomizeBookingsPage
