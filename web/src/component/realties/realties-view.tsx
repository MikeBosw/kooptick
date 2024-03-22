import React from "react"
import { Theme } from "@mui/material"
import EntityView from "../entity-view/entity-view"
import { KooptianRealties, useRealtyStream } from "../../lib/data/realty-ops"
import { getRealties } from "../../lib/ktg/ktg-realty"
import RealtyCompositeRenderMeta from "../entity-render/realty-render"
import RealtyComposite from "../../entity/realty-composite"
import { KooptianClients, useClientStream } from "../../lib/data/client-ops"

import makeStyles from "@mui/styles/makeStyles"
import { be } from "../../lib/nulls"
import { useLoadingEffect } from "../../lib/loading/loading-context"
import { useFreshBookingStream } from "../../lib/data/booking-ops"

type HideShow = "hide" | "show"

type HideShowState = {
  visibility: HideShow
  setVisibility: (visibility: HideShow) => void
}

const useStyles = makeStyles((theme: Theme) => ({
  clientSelectBox: {
    width: theme.spacing(40),
  },
  clientSelectBoxCramped: {
    width: theme.spacing(30),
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
    width: theme.spacing(6),
  },
  warningText: {
    color: theme.palette.warning.main,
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
export const UnownedRealtiesView: React.FunctionComponent = () => {
  const classes = useStyles()
  const { data: dataRealties } = useRealtyStream("NOT_FOR_INVOICES", {
    archived: { _eq: false },
    client_id: { _is_null: true },
  })
  if (!dataRealties) {
    return <span />
  }
  const metaBasic = RealtyCompositeRenderMeta.create()
  const meta = RealtyCompositeRenderMeta.builder()
    .withSortOrder(["name"])
    .withRender("name", (name, realty, state) => {
      const disabled = (state as HideShowState).visibility === "hide" || undefined
      return (
        <span className={disabled && classes.hiddenRealty}>
          {be(metaBasic.fields.name.render)(name, realty)}
        </span>
      )
    })
    .withRender("client", (client) => {
      if (client) {
        return <span />
      }
      return <span className={classes.warningText}>Unspecified</span>
    })
    .build()

  return (
    <EntityView<RealtyComposite, KooptianRealties, RealtyComposite, HideShowState>
      untitled
      embed
      useStream={() =>
        useRealtyStream("NOT_FOR_INVOICES", {
          archived: { _eq: false },
          client_id: { _is_null: true },
        })
      }
      getEntities={(d) => getRealties(d, meta)?.filter((r) => !r.archived && !r.client)}
      fields={["name", "client"]}
      meta={meta}
      tableProps={{
        dense: true,
        onRowClick: () => undefined,
      }}
    />
  )
}

const RealtiesView: React.FunctionComponent = () => {
  const { data: clients, loading: loadingClients } = useClientStream("include_disabled")
  const realties = useRealtyStream("NOT_FOR_INVOICES")
  const loadingRealties = realties.loading
  useLoadingEffect("view-all-active-realties", { loadingClients, loadingBookings: loadingRealties })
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
      useStream={() => realties}
      getEntities={(d) => getRealties(d)?.filter((r) => !r.archived && !!r.client)}
      fields={["name", "address", "client"]}
      meta={meta}
    />
  )
}

export default RealtiesView
