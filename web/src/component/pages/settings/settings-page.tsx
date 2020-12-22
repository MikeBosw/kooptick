import React from "react"
import Layout from "../../layout"
import Gv from "../../grid/gv"

const SettingsPage: React.FunctionComponent = () => {
  return (
    <Layout restricted={true}>
      <Gv>[TD: settings]</Gv>
    </Layout>
  )
}

export default SettingsPage
