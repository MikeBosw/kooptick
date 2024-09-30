import React, { useEffect, useState } from "react"
import Client from "../../../../entity/client"
import Gv from "../../../grid/gv"
import Gh from "../../../grid/gh"
import { Typography } from "@mui/material"
import EntityView from "../../../entity-view/entity-view"
import { KooptianClients, useClientStream } from "../../../../lib/data/client-ops"
import ClientRenderMeta from "../../../entity-render/client-render"
import makeStyles from "@mui/styles/makeStyles"
import { useLoadingEffect } from "../../../../lib/loading/loading-context"
import { Moment } from "moment"
import ContainedTextButton from "../../../contained-text-button"
import { extractClientIds, InvoicesInRange } from "../../../../lib/data/transform/report-transform"
import { getClients } from "../../../../lib/ktg/ktg-client"
import { useGetInvoicesInRangeQuery } from "../../../../generated/graphql"
import { useKooptian, useKooptianMaybe } from "../../../../lib/auth/auth-context"

const styles = () => ({
  shortTableBody: {
    height: "30vh",
  },
})

const useStyles = makeStyles(styles)

type ReportClientPickerViewProps = {
  state: {
    clientsSelected: readonly Client[] | null
    setClientsSelected: (clients: readonly Client[] | null) => void
  }
  range: {
    from: Moment
    to: Moment
  }
  invoicesInRange: InvoicesInRange
  proceed: () => void
  back: () => void
}

const ReportClientPickerViewImpl: React.FunctionComponent<ReportClientPickerViewProps> = ({
  state: { clientsSelected, setClientsSelected },
  range,
  invoicesInRange,
  proceed,
  back,
}) => {
  const classes = useStyles()
  const { data, loading } = useClientStream("exclude_disabled", "exclude_ignored")
  const [didSelect, setDidSelect] = useState(false)
  const { clientIds } = extractClientIds(invoicesInRange)
  const clients = data?.clients.filter((c) => clientIds.has(c.id))
  useEffect(() => {
    if (didSelect || !data || !clients) {
      return
    }
    setClientsSelected(clients)
    setDidSelect(true)
  }, [didSelect, data])
  useLoadingEffect("report-client-picker awaiting list of clients", { loading })

  if (!data || clients === undefined) {
    return null
  }

  return (
    <Gv spacious>
      <Gh>
        <Typography variant={"h6"}>Select Client(s)</Typography>
      </Gh>
      <Gh>
        <Typography>
          {clients.length === 0 ? "No" : "The following"} clients have invoice activity from{" "}
          {range.from.toDate().toLocaleDateString()} to {range.to.toDate().toLocaleDateString()}.
        </Typography>
      </Gh>
      <EntityView<Client, KooptianClients>
        tableProps={{ tableBodyClass: classes.shortTableBody }}
        useStream={() => ({ data: { ...data, clients }, loading: false })}
        getEntities={getClients}
        embed
        fields={["firstName", "lastName", "email"]}
        meta={ClientRenderMeta.create()}
        onRowClick={() => undefined}
        selectionState={[
          clientsSelected || [],
          (clients) => {
            setClientsSelected(clients)
          },
        ]}
      />
      <Gh>
        <ContainedTextButton color={"secondary"} onClick={back}>
          Back
        </ContainedTextButton>
        <ContainedTextButton disabled={clients.length === 0} onClick={proceed}>
          Next
        </ContainedTextButton>
      </Gh>
    </Gv>
  )
}
const ReportClientPickerViewLoader: React.FunctionComponent<
  Omit<ReportClientPickerViewProps, "invoicesInRange"> & {
    setInvoicesInRange: (invoices: InvoicesInRange) => void
  }
> = (props) => {
  const { range, setInvoicesInRange } = props
  const kooptian = useKooptian()
  const { data, loading } = useGetInvoicesInRangeQuery({
    fetchPolicy: "cache-first",
    variables: {
      start: range.from.toISOString(),
      end: range.to.toISOString(),
      username: kooptian.username,
    },
  })
  useLoadingEffect("report-client-picker awaiting invoices", { loading })
  const [didUpdateInvoices, setDidUpdateInvoices] = useState(false)
  useEffect(() => {
    if (didUpdateInvoices || !data) {
      return
    }
    setDidUpdateInvoices(true)
    setInvoicesInRange(data)
  }, [didUpdateInvoices, data])
  return null
}

export const ReportClientPickerView: React.FunctionComponent<
  Omit<ReportClientPickerViewProps, "invoicesInRange"> & {
    invoicesInRange: InvoicesInRange | undefined
    setInvoicesInRange: (invoices: InvoicesInRange) => void
  }
> = ({ invoicesInRange, setInvoicesInRange, ...rest }) => {
  const kooptian = useKooptianMaybe()
  if (!kooptian) {
    return null
  }
  if (invoicesInRange) {
    return <ReportClientPickerViewImpl {...rest} invoicesInRange={invoicesInRange} />
  } else {
    return <ReportClientPickerViewLoader {...rest} setInvoicesInRange={setInvoicesInRange} />
  }
}
