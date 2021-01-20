import React, { FunctionComponent, MouseEventHandler, useState } from "react"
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
import { Archive, RestoreFromTrash } from "@material-ui/icons"
import { useLoadingEffect } from "../../lib/loading/loading-context"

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
  onCreateClient?: (r: RealtyComposite) => Promise<Client>
  onSelect: (r: RealtyComposite, c: Client | undefined) => void
  disabled?: boolean
}> = ({ realty, clients, renderingById, onCreateClient, onSelect, disabled }) => {
  const classes = useStyles()
  const cramped = useCramped()
  const [value, setValue] = useState<Client | null>(realty.client || null)

  const select = (value: Client | null) => {
    setValue(value)
    onSelect(realty, value || undefined)
  }
  return (
    <Autocomplete
      disabled={disabled}
      className={cramped ? classes.clientSelectBoxCramped : classes.clientSelectBox}
      classes={{
        input: cramped ? classes.clientSelectFontCramped : classes.clientSelectFont,
        listbox: cramped ? classes.clientSelectFontCramped : classes.clientSelectFont,
      }}
      options={onCreateClient ? ["[Create Client]", ...clients] : (clients as (string | Client)[])}
      getOptionLabel={(c) => (typeof c === "string" ? c : be(renderingById.get(c.id)))}
      getOptionSelected={(a, b) => {
        if (typeof a === "string" && typeof b === "string") {
          return true
        }
        if (typeof a === "string" || typeof b === "string") {
          return false
        }
        return a.id === b.id
      }}
      autoHighlight
      renderOption={(c) =>
        typeof c === "string" ? (
          <span>
            <i>Other / New Client</i>
          </span>
        ) : (
          be(renderingById.get(c.id))
        )
      }
      value={value}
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
      onChange={(_, v) => {
        if (typeof v === "string") {
          if (onCreateClient) {
            onCreateClient(realty).then((client) => select(client))
          }
        } else {
          select(v)
        }
      }}
    />
  )
}

const RealtyActions: FunctionComponent<{
  entity: RealtyComposite
  onHideShow: (r: RealtyComposite, visibility: HideShow) => void
  state: HideShowState
}> = ({ entity: realty, onHideShow, state: visibilityState }) => {
  const classes = useStyles()
  const { visibility, setVisibility } = visibilityState
  const caption = visibility === "show" ? "Archive" : "Restore"
  const action: MouseEventHandler = (e) => {
    e.stopPropagation()
    const next = visibility === "show" ? "hide" : "show"
    setVisibility(next)
    onHideShow(realty, next)
  }
  const Icon = visibility === "show" ? Archive : RestoreFromTrash
  const color = visibility === "show" ? "primary" : "secondary"
  return (
    <div className={classes.slightlyWideButton}>
      <ContainedIconButton wee color={color} caption={caption} onClick={action}>
        <Icon />
      </ContainedIconButton>
    </div>
  )
}

export type RealtyModificationState = {
  readonly archived: boolean
  readonly client: Client | undefined
}

export const NO_MODIFICATION: RealtyModificationState = { archived: false, client: undefined }

export const UnownedRealtiesView: React.FunctionComponent<{
  onUpdate: (realty: RealtyComposite, state: RealtyModificationState) => void
}> = ({ onUpdate }) => {
  const classes = useStyles()
  const { data: dataClients } = useClientStream()
  const { data: dataRealties } = useRealtyStream("NOT_FOR_INVOICES")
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
  const clientSelectionByRealtyId = new Map<string, Client | undefined>(
    realties.map((r) => {
      return [r.realty.id, undefined]
    })
  )
  const fireUpdate = (realty: RealtyComposite) => {
    onUpdate(realty, {
      archived: visibilityByRealtyId.get(realty.id) === "hide",
      client: clientSelectionByRealtyId.get(realty.id),
    })
  }
  const onVisibilityChange = (realty: RealtyComposite, visibility: HideShow) => {
    visibilityByRealtyId.set(realty.id, visibility)
    fireUpdate(realty)
  }
  const onClientChange = (realty: RealtyComposite, client: Client | undefined) => {
    clientSelectionByRealtyId.set(realty.id, client)
    fireUpdate(realty)
  }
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
          onSelect={onClientChange}
        />
      )
    })
    .build()

  return (
    <EntityView<RealtyComposite, KooptianRealties, RealtyComposite, HideShowState>
      untitled
      embed
      useStream={() => useRealtyStream("NOT_FOR_INVOICES")}
      getEntities={(d) => getRealties(d)?.filter((r) => !r.archived && !r.client)}
      fields={["name", "client"]}
      meta={meta}
      tableProps={{
        dense: true,
        createRowState: () => {
          const [visibility, setVisibility] = useState<HideShow>("show")
          return { visibility, setVisibility }
        },
        actionsComponent: function RealtyActionsWrapper({
          entity,
          state,
        }: {
          entity: RealtyComposite
          state?: HideShowState
        }) {
          return <RealtyActions entity={entity} onHideShow={onVisibilityChange} state={be(state)} />
        },
        onRowClick: () => undefined,
      }}
    />
  )
}

const RealtiesView: React.FunctionComponent = () => {
  const { data: clients, loading: loadingClients } = useClientStream()
  const { loading: loadingRealties } = useRealtyStream("NOT_FOR_INVOICES")

  useLoadingEffect("view-all-active-realties", loadingClients || loadingRealties, [
    loadingClients,
    loadingRealties,
  ])
  if (loadingRealties || loadingClients) {
    return <span />
  }
  const { renderingByClientId } = getInitialState(clients)
  const meta = RealtyCompositeRenderMeta.builder()
    .withRender("client", (client) => {
      if (client) {
        const rendering = renderingByClientId.get(client.id)
        if (rendering) {
          return rendering
        }
      }
      return <b>Not Specified</b>
    })
    .build()

  return (
    <EntityView<RealtyComposite, KooptianRealties>
      useStream={() => useRealtyStream("NOT_FOR_INVOICES")}
      getEntities={(d) => getRealties(d)?.filter((r) => !r.archived && !!r.client)}
      fields={["name", "client"]}
      meta={meta}
    />
  )
}

export default RealtiesView
