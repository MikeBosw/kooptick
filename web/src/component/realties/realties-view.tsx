import React, { FunctionComponent, useState } from "react"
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
import ContainedIconButton from "../contained-icon-button"
import { Visibility, VisibilityOff } from "@material-ui/icons"

type HideShow = "hide" | "show"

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
  hiddenRealty: {
    opacity: 0.5,
    pointerEvents: "none",
  },
}))

const getInitialState = (
  clientData: KooptianClients | undefined,
  realtyData: KooptianRealties | undefined
) => {
  const countByName = new Map<string, number>()
  const clients = clientData?.clients || []
  clients.forEach((c) =>
    countByName.set(
      `${c.firstName} ${c.lastName}`,
      (countByName.get(`${c.firstName} ${c.lastName}`) || 0) + 1
    )
  )
  const renderingByClientId = new Map<string, string>()
  clients.forEach((c) => {
    let value: string
    if ((countByName.get(`${c.firstName} ${c.lastName}`) || 1) > 1) {
      value = `${c.firstName} ${c.lastName} (${c.email})`
    } else {
      value = `${c.firstName} ${c.lastName}`
    }
    renderingByClientId.set(c.id, value)
  })
  const realties = realtyData?.realties || []
  const visibilityByRealtyId = new Map<string, HideShow>(realties.map((r) => [r.realty.id, "show"]))
  return { renderingByClientId, visibilityByRealtyId, clients }
}

const ClientSelectBox: React.FunctionComponent<{
  realty: RealtyComposite
  clients: readonly Client[]
  renderingById: ReadonlyMap<string, string>
  disabled?: boolean
}> = ({ realty, clients, renderingById, disabled }) => {
  const classes = useStyles()
  const cramped = useCramped()

  const onAdd = () => {
    console.log("pretending to activate client creation view")
  }

  return (
    <Autocomplete
      disabled={disabled}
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

const RealtyActions: FunctionComponent<{
  row: RealtyComposite
  onHideShow: (r: RealtyComposite, visibility: HideShow) => void
}> = ({ row, onHideShow }) => {
  const [visibility, setVisibility] = useState<HideShow>("show")
  const caption = visibility === "show" ? "Hide" : "Show"
  const action = () => {
    const next = visibility === "show" ? "hide" : "show"
    setVisibility(next)
    onHideShow(row, next)
  }
  const Icon = visibility === "show" ? VisibilityOff : Visibility
  return (
    <ContainedIconButton caption={caption} onClick={action}>
      <Icon />
    </ContainedIconButton>
  )
}

export const UnownedRealtiesView: React.FunctionComponent = () => {
  const classes = useStyles()
  const { data: dataClients } = useClientStream()
  const { data: dataRealties } = useRealtyStream()
  const {
    renderingByClientId,
    visibilityByRealtyId: visibilityByRealtyIdInitial,
    clients,
  } = getInitialState(dataClients, dataRealties)
  const [visibilityByRealtyId, setVisibilityByRealtyId] = useState(visibilityByRealtyIdInitial)
  const metaBasic = RealtyCompositeRenderMeta.create()
  const meta = RealtyCompositeRenderMeta.builder()
    .withRender("name", (name, realty) => {
      const disabled = visibilityByRealtyId.get(realty.id) === "hide" || undefined
      return (
        <span className={disabled && classes.hiddenRealty}>
          {be(metaBasic.fields.name.render)(name, realty)}
        </span>
      )
    })
    .withRender("client", (client, realty) => {
      const disabled = visibilityByRealtyId.get(realty.id) === "hide" || undefined
      if (client) {
        return <span />
      }
      return (
        <ClientSelectBox
          disabled={disabled}
          realty={realty}
          clients={clients}
          renderingById={renderingByClientId}
        />
      )
    })
    .build()

  const onVisibilityChange = (realty: RealtyComposite, visibility: HideShow) => {
    console.log(`pretending to update visibility of ${realty.name} to "${visibility}"`)
    visibilityByRealtyId.set(realty.id, visibility)
    setVisibilityByRealtyId(new Map(visibilityByRealtyId))
  }

  return (
    <EntityView<RealtyComposite, KooptianRealties>
      untitled
      embed
      useStream={useRealtyStream}
      getEntities={(d) => getRealties(d)?.filter((r) => !r.client)}
      fields={["name", "client"]}
      meta={meta}
      onRowClick={() => undefined}
      tableProps={{
        actionsComponent: function RealtyActionsWrapper(row: RealtyComposite) {
          return <RealtyActions row={row} onHideShow={onVisibilityChange} />
        },
      }}
    />
  )
}

const ClientRendering: React.FunctionComponent<{ rendering?: string; className?: string }> = ({
  rendering,
  className,
}) => <span className={className}>{rendering ? rendering : <b>Not Specified</b>}</span>

const RealtiesView: React.FunctionComponent = () => {
  const classes = useStyles()
  const { data: clients } = useClientStream()
  const { data: realties } = useRealtyStream()
  const { renderingByClientId } = getInitialState(clients, realties)
  const meta = RealtyCompositeRenderMeta.builder()
    .withRender("client", (client) => {
      if (client) {
        return be(renderingByClientId.get(client.id))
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
