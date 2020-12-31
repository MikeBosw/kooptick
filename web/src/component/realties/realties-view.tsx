import React from "react"
import { TextField, Theme } from "@material-ui/core"
import EntityView from "../entity-view/entity-view"
import { KooptianRealties, useRealtyStream } from "../../lib/data/realty-ops"
import { getRealties } from "../../lib/ktg/ktg-realty"
import RealtyCompositeRenderMeta from "../entity-render/realty-render"
import RealtyComposite from "../../entity/realty-composite"
import { Autocomplete } from "@material-ui/lab"
import { KooptianClients, useClientStream } from "../../lib/data/client-ops"
import Client from "../../entity/client"

import { makeStyles } from "@material-ui/core/styles"
import { useCramped } from "../../lib/screen"
import { be } from "../../lib/nulls"
import Gh from "../grid/gh"
import { Add } from "@material-ui/icons"
import ContainedIconButton from "../contained-icon-button"

const useStyles = makeStyles((theme: Theme) => ({
  clientSelectBox: {
    width: theme.spacing() * 40,
  },
  clientSelectBoxCramped: {
    width: theme.spacing() * 30,
  },
  clientSelectFont: {
    fontSize: theme.typography.body2.fontSize,
  },
  clientSelectFontCramped: {
    fontSize: theme.typography.caption.fontSize,
  },
}))

const ClientSelectBox: React.FunctionComponent<{
  realty: RealtyComposite
  clients: readonly Client[]
  renderingById: ReadonlyMap<string, string>
}> = ({ realty, clients, renderingById }) => {
  const classes = useStyles()
  const cramped = useCramped()

  const onAdd = () => {
    console.log("pretending to activate client creation view")
  }

  return (
    <Autocomplete
      className={cramped ? classes.clientSelectBoxCramped : classes.clientSelectBox}
      classes={{
        input: cramped ? classes.clientSelectFontCramped : classes.clientSelectFont,
        listbox: cramped ? classes.clientSelectFontCramped : classes.clientSelectFont,
      }}
      options={["[Create Client]", ...clients]}
      getOptionLabel={(c) => (typeof c === "string" ? c : be(renderingById.get(c.id)))}
      renderOption={(c) =>
        typeof c === "string" ? (
          <span>
            <i>Other / New Client</i>
          </span>
        ) : (
          be(renderingById.get(c.id))
        )
      }
      defaultValue={realty.client}
      size={"small"}
      renderInput={(params) => (
        <TextField
          {...params}
          multiline
          placeholder={"Not Specified"}
          variant="standard"
          size={"small"}
        />
      )}
    />
  )
}

export const UnownedRealtiesView: React.FunctionComponent = () => {
  const { data } = useClientStream()

  const { renderingById, clients } = extracted(data)
  const meta = RealtyCompositeRenderMeta.builder()
    .withRender("client", (client, realty) => {
      if (client) {
        return be(renderingById.get(client.id))
      }
      return <ClientSelectBox realty={realty} clients={clients} renderingById={renderingById} />
    })
    .build()

  return (
    <EntityView<RealtyComposite, KooptianRealties>
      untitled
      embed
      useStream={useRealtyStream}
      getEntities={(d) => getRealties(d)?.filter((r) => !r.client)}
      fields={["name", "client"]}
      meta={meta}
      onRowClick={() => undefined}
    />
  )
}

function extracted(data: KooptianClients | undefined) {
  const countByName = new Map<string, number>()
  const clients = data?.clients || []
  clients.forEach((c) =>
    countByName.set(
      `${c.firstName} ${c.lastName}`,
      (countByName.get(`${c.firstName} ${c.lastName}`) || 0) + 1
    )
  )
  const renderingById = new Map<string, string>()
  clients.forEach((c) => {
    let value: string
    if ((countByName.get(`${c.firstName} ${c.lastName}`) || 1) > 1) {
      value = `${c.firstName} ${c.lastName} (${c.email})`
    } else {
      value = `${c.firstName} ${c.lastName}`
    }
    renderingById.set(c.id, value)
  })
  return { renderingById, clients }
}

const RealtiesView: React.FunctionComponent = () => {
  const { data } = useClientStream()
  const { renderingById } = extracted(data)
  const meta = RealtyCompositeRenderMeta.builder()
    .withRender("client", (client) => {
      if (client) {
        return be(renderingById.get(client.id))
      }
      return <b>Not Specified</b>
    })
    .build()

  return (
    <EntityView<RealtyComposite, KooptianRealties>
      useStream={useRealtyStream}
      getEntities={getRealties}
      fields={["name", "client"]}
      meta={meta}
      onRowClick={() => undefined}
    />
  )
}

export default RealtiesView
