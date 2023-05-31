import React from "react"
import Gv from "../../../grid/gv"
import Layout from "../../../layout"
import { useRouteHash } from "../../../../lib/route/route"
import { parseDatesRouteHash } from "../../../../lib/route/dates-from-route"
import Client from "../../../../entity/client"
import { Card, CardContent, CardHeader } from "@mui/material"
import { ReportDateRangePicker } from "./report-date-range-picker"
import { ReportClientPickerView } from "./report-client-picker"
import { ReportConfirmView } from "./report-confirm"
import { useKooptianTimeZone } from "../../../../lib/data/kooptian-ops"
import { DEFAULT_TIME_ZONE } from "../../../../lib/time/time"

const CreateReportPage: React.FunctionComponent = () => {
  const hash = useRouteHash()
  const { data: timeZone } = useKooptianTimeZone(DEFAULT_TIME_ZONE)
  const datesFromHash = parseDatesRouteHash(hash, timeZone ?? DEFAULT_TIME_ZONE)
  const [clientsSelected, setClientsSelected] = React.useState<readonly Client[] | null>(null)
  const pickDate = !datesFromHash
  const pickClients = !!datesFromHash && !clientsSelected
  const confirmReport = !!datesFromHash && !!clientsSelected
  return (
    <Layout restricted={true}>
      <Gv>
        <Card>
          <CardHeader title={"Multi-Invoice Report"} subheader={"What should be included?"} />
          <CardContent>
            {pickDate && <ReportDateRangePicker />}
            {pickClients && (
              <ReportClientPickerView state={{ clientsSelected, setClientsSelected }} />
            )}
            {confirmReport && <ReportConfirmView dates={datesFromHash} clients={clientsSelected} />}
          </CardContent>
        </Card>
      </Gv>
    </Layout>
  )
}

export default CreateReportPage
