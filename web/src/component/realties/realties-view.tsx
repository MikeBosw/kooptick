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
import { Delete, RestoreFromTrash, Visibility, VisibilityOff } from "@material-ui/icons"

type HideShow = "hide" | "show"

type HideShowState = {
  visibility: HideShow
  setVisibility: (visibility: HideShow) => void
}

const useStyles = makeStyles((theme: Theme) => ({
  clientSelectBox: {
    width: theme.spacing() * 40,
  },
  clientSelectBoxCramped: {
    width: theme.spacing() * 30,
  },
  clientSelectFont: {
    fontSize: theme.typography.caption.fontSize,
  },
  clientSelectFontCramped: {
    fontSize: theme.typography.caption.fontSize,
  },
  hiddenRealty: {
    opacity: 0.5,
    pointerEvents: "none",
  },
  slightlyWideButton: {
    width: theme.spacing() * 6,
  },
}))

const getInitialState = (clientData: KooptianClients | undefined) => {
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
  return { renderingByClientId, clients }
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
          placeholder={disabled ? "Archived" : "Select Owner"}
          variant="standard"
          size={"small"}
        />
      )}
    />
  )
}

const RealtyActions: FunctionComponent<{
  realty: RealtyComposite
  onHideShow: (r: RealtyComposite, visibility: HideShow) => void
  visibilityState: HideShowState
}> = ({ realty, onHideShow, visibilityState }) => {
  const classes = useStyles()
  const { visibility, setVisibility } = visibilityState
  const caption = visibility === "show" ? "Archive" : "Restore"
  const action = () => {
    const next = visibility === "show" ? "hide" : "show"
    setVisibility(next)
    onHideShow(realty, next)
  }
  const Icon = visibility === "show" ? Delete : RestoreFromTrash
  const color = visibility === "show" ? "primary" : "secondary"
  return (
    <div className={classes.slightlyWideButton}>
      <ContainedIconButton wee color={color} caption={caption} onClick={action}>
        <Icon />
      </ContainedIconButton>
    </div>
  )
}

export const UnownedRealtiesView: React.FunctionComponent = () => {
  const classes = useStyles()
  const { data: dataClients } = useClientStream()
  const { data: dataRealties } = useRealtyStream()
  const { renderingByClientId, clients } = getInitialState(dataClients)
  if (!dataRealties) {
    return <span />
  }
  const realties = dataRealties?.realties || []
  const visibilityByRealtyId = new Map<string, HideShow>(
    realties.map((r) => {
      return [r.realty.id, "show"]
    })
  )

  const metaBasic = RealtyCompositeRenderMeta.create()
  const meta = RealtyCompositeRenderMeta.builder()
    .withRender("name", (name, realty, state) => {
      const disabled = (state as HideShowState).visibility === "hide" || undefined
      return (
        <span className={disabled && classes.hiddenRealty}>
          {be(metaBasic.fields.name.render)(name, realty)}
        </span>
      )
    })
    .withRender("client", (client, realty, state) => {
      if (client) {
        return <span />
      }
      const disabled = (state as HideShowState).visibility === "hide" || undefined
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
    visibilityByRealtyId.set(realty.id, visibility)
  }

  return (
    <EntityView<RealtyComposite, KooptianRealties, RealtyComposite, HideShowState>
      untitled
      embed
      useStream={useRealtyStream}
      getEntities={(d) => getRealties(d)?.filter((r) => !r.client)}
      fields={["name", "client"]}
      meta={meta}
      onRowClick={() => undefined}
      tableProps={{
        dense: true,
        createRowState: () => {
          const [visibility, setVisibility] = useState<HideShow>("show")
          return { visibility, setVisibility }
        },
        actionsComponent: function RealtyActionsWrapper(
          row: RealtyComposite,
          state?: HideShowState
        ) {
          return (
            <RealtyActions
              realty={row}
              onHideShow={onVisibilityChange}
              visibilityState={be(state)}
            />
          )
        },
      }}
    />
  )
}

const RealtiesView: React.FunctionComponent = () => {
  const { data: clients } = useClientStream()
  const { renderingByClientId } = getInitialState(clients)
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
