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
import { Env } from "../../../../lib/env/env"
import { useDefaultInvoiceCurrency } from "../../../../lib/data/i18n-ops"

const CreateReportPage: React.FunctionComponent = () => {
  const router = useRouter()
  const hash = useRouteHash()
  const { data: currency } = useDefaultInvoiceCurrency()
  const { data: timeZone } = useKooptianTimeZone(DEFAULT_TIME_ZONE)
  const datesFromHash = parseDatesRouteHash(hash, timeZone ?? DEFAULT_TIME_ZONE)
  const [invoicesInRange, setInvoicesInRange] = useState<InvoicesInRange>()
  const [clientsSelected, setClientsSelected] = useState<readonly Client[] | null>(null)
  const [didConfirmClients, setDidConfirmClients] = useState(false)
  const pickDate = !datesFromHash
  const pickClients = !pickDate && (!clientsSelected || !didConfirmClients)
  const pickFinalDetails =
    !pickDate && !pickClients && !!invoicesInRange && !!clientsSelected && !!currency
  Env.browser &&
    console.log("the story so far", {
      datesFromHash,
      invoicesInRange,
      clientsSelected,
      didConfirmClients,
      currency,
    })
  const title = pickDate
    ? "What should be included?"
    : pickClients
      ? "Who should be included?"
      : pickFinalDetails
        ? "Download to CSV"
        : "Loading..."
  return (
    <Layout restricted={true}>
      <Gv>
        <Card>
          <CardHeader title={"Multi-Invoice Report"} subheader={title} />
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
                setInvoicesInRange={setInvoicesInRange}
                state={{ clientsSelected, setClientsSelected }}
                proceed={() => {
                  const clientIds = new Set(clientsSelected?.map((c) => c.id) || [])
                  setDidConfirmClients(true)
                  if (invoicesInRange) {
                    setInvoicesInRange({
                      invoice: invoicesInRange.invoice.filter((invoice) =>
                        clientIds.has(invoice.client_id)
                      ),
                    })
                  }
                }}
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
                currency={currency}
                back={() => {
                  setDidConfirmClients(false)
                }}
              />
            )}
          </CardContent>
        </Card>
      </Gv>
    </Layout>
  )
}

export default CreateReportPage
