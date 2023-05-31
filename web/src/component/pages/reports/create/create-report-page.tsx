import React, { useState } from "react"
import Gv from "../../../grid/gv"
import Layout from "../../../layout"
import { Routes, useRouteHash } from "../../../../lib/route/route"
import { parseDatesRouteHash } from "../../../../lib/route/dates-from-route"
import Client from "../../../../entity/client"
import { Card, CardContent, CardHeader } from "@mui/material"
import { ReportDateRangePicker } from "./report-date-range-picker"
import { ReportClientPickerView } from "./report-client-picker"
import { ReportConfirmView } from "./report-confirm"
import { useKooptianTimeZone } from "../../../../lib/data/kooptian-ops"
import { DEFAULT_TIME_ZONE } from "../../../../lib/time/time"
import { useRouter } from "next/router"
import { InvoicesInRange } from "../../../../lib/data/transform/report-transform"

const CreateReportPage: React.FunctionComponent = () => {
  const router = useRouter()
  const hash = useRouteHash()
  const { data: timeZone } = useKooptianTimeZone(DEFAULT_TIME_ZONE)
  const datesFromHash = parseDatesRouteHash(hash, timeZone ?? DEFAULT_TIME_ZONE)
  const [invoicesInRange, setInvoicesInRange] = useState<InvoicesInRange>()
  const [clientsSelected, setClientsSelected] = React.useState<readonly Client[] | null>(null)
  const [didConfirmClients, setDidConfirmClients] = useState(false)
  const pickDate = !datesFromHash
  const pickClients = !!datesFromHash && (!clientsSelected || !didConfirmClients)
  const pickFinalDetails =
    !!datesFromHash && !!clientsSelected && didConfirmClients && invoicesInRange
  return (
    <Layout restricted={true}>
      <Gv>
        <Card>
          <CardHeader title={"Multi-Invoice Report"} subheader={"What should be included?"} />
          <CardContent>
            {pickDate && (
              <ReportDateRangePicker
                setInvoicesInRange={(i) => {
                  setInvoicesInRange(i)
                  setClientsSelected(null)
                  setDidConfirmClients(false)
                }}
              />
            )}
            {pickClients && (
              <ReportClientPickerView
                range={datesFromHash}
                invoicesInRange={invoicesInRange}
                state={{ clientsSelected, setClientsSelected }}
                proceed={() => setDidConfirmClients(true)}
                back={() => {
                  setInvoicesInRange(undefined)
                  setClientsSelected(null)
                  setDidConfirmClients(false)
                  Routes.go(
                    router,
                    router.asPath.slice(0, router.asPath.indexOf("#")),
                    "on-click"
                  ).then()
                }}
              />
            )}
            {pickFinalDetails && (
              <ReportConfirmView
                dates={datesFromHash}
                clients={clientsSelected}
                invoicesInRange={invoicesInRange}
              />
            )}
          </CardContent>
        </Card>
      </Gv>
    </Layout>
  )
}

export default CreateReportPage
