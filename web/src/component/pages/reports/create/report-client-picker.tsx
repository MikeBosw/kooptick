import React from "react"
import Client from "../../../../entity/client"
import Gv from "../../../grid/gv"
import Gh from "../../../grid/gh"
import { Theme, Typography } from "@mui/material"
import EntityView from "../../../entity-view/entity-view"
import { KooptianClients, useClientStream } from "../../../../lib/data/client-ops"
import { getClients } from "../../../../lib/ktg/ktg-client"
import ClientRenderMeta from "../../../entity-render/client-render"
import makeStyles from "@mui/styles/makeStyles"

const styles = (theme: Theme) => ({
  shortTableBody: {
    height: "30vh",
  },
})

const useStyles = makeStyles(styles)

export const ReportClientPickerView: React.FunctionComponent<{
  state: {
    clientsSelected: readonly Client[] | null
    setClientsSelected: (clients: readonly Client[] | null) => void
  }
}> = ({ state: { clientsSelected, setClientsSelected } }) => {
  const classes = useStyles()
  return (
    <Gv spacious>
      <Gh>
        <Typography variant={"h6"}>Client(s)</Typography>
      </Gh>
      <Gh>
        <Typography>These are the clients with invoice activity.</Typography>
      </Gh>
      <EntityView<Client, KooptianClients>
        tableProps={{ tableBodyClass: classes.shortTableBody }}
        useStream={useClientStream}
        getEntities={(d) => {
          return getClients(d)
        }}
        embed
        fields={["firstName", "lastName", "email"]}
        meta={ClientRenderMeta.create()}
        selectionState={[
          clientsSelected || [],
          (clients) => {
            setClientsSelected(clients)
          },
        ]}
      />
    </Gv>
  )
}
