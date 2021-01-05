import React from "react"
import { useRouter } from "next/router"
import Layout from "../../../layout"
import EntityViewSingle from "../../../entity-view/entity-view-single"
import ClientRenderMeta from "../../../entity-render/client-render"
import { useClientStream, useUpdateClient } from "../../../../lib/data/client-ops"
import { Card, CardContent, CardHeader, Typography } from "@material-ui/core"

import { makeStyles, Theme } from "@material-ui/core/styles"
import Gv from "../../../grid/gv"
import EntityView from "../../../entity-view/entity-view"
import RealtyCompositeRenderMeta from "../../../entity-render/realty-render"
import { getRealties } from "../../../../lib/ktg/ktg-realty"
import { useRealtyStream } from "../../../../lib/data/realty-ops"
import Gh from "../../../grid/gh"
import TextFieldWithActions from "../../../text-field-with-actions/text-field-with-actions"
import WithEntity from "../../../entity-view/with-entity"
import { getClient } from "../../../../lib/ktg/ktg-client"
import Client from "../../../../entity/client"
import { NUMBER_WITH_HUNDREDTHS } from "../../../../lib/text/text"
import { useValuationStore } from "../../../../lib/data/store/valuation-store-context"
import BookingValuation, { KooptianFee } from "../../../../entity/booking-valuation"
import uuid4 from "../../../../lib/uuid4"
import { bookingValuationCopy, MANAGEMENT_RATE } from "../../../../lib/invoice/booking-computation"
import { be } from "../../../../lib/nulls"
import { useUpdateBookingValuation } from "../../../../lib/data/booking-valuation-ops"

const useStyles = makeStyles((theme: Theme) => ({
  clientInfoContainer: {
    width: "60vw",
  },
  realtyTable: {
    height: "14vh",
  },
}))

const ManagementRateEditor: React.FunctionComponent<{
  entity: Client
  defaultValuation: BookingValuation
  clientValuation: BookingValuation | undefined
}> = ({ entity: client, clientValuation, defaultValuation }) => {
  const classes = useStyles()
  const updateClient = useUpdateClient()
  const valuationStore = useValuationStore()
  const updateValuation = useUpdateBookingValuation()
  const { data: valuation } = valuationStore.getOrCreateBookingValuationForClient(
    client,
    clientValuation || bookingValuationCopy(defaultValuation, { id: uuid4(), isDefault: false })
  )
  if (!valuation) {
    return <span />
  }
  return (
    <TextFieldWithActions
      label={"Management Rate"}
      defaultValue={`${client.managementRate}`}
      onSave={async (r) => {
        if (isNaN(Number(r))) {
          throw new Error("Must be numeric.")
        }
        if (!valuation) {
          return
        }
        let newValuation: BookingValuation
        if (isNaN(Number(r))) {
          newValuation = valuation
        } else {
          const managementRateAsFee = be(
            valuation.namedFees.find(
              (f) => f.getId() === MANAGEMENT_RATE && f.kind === "fee-kooptian"
            )
          ) as KooptianFee
          const updatedValuation = valuation.withRevisedFee(managementRateAsFee, {
            amount: `${Number(r)}`,
            displayName: managementRateAsFee.displayName,
          })
          newValuation = await updateValuation(updatedValuation)
        }
        await updateClient(
          { ...client, managementRate: isNaN(Number(r)) ? undefined : Number(r) },
          newValuation
        )
      }}
      render={{
        allowInput: (s) => !!s.match(NUMBER_WITH_HUNDREDTHS),
        valueToRendering: (s) => `${Math.round(Number(s) * 10000) / 100}`,
        renderingToValue: (s) => `${Number(s) / 100}`,
      }}
      textFieldProps={{
        adornWithPercent: true,
        numeric: true,
        className: classes.percentTextField,
      }}
    />
  )
}

const ClientPage: React.FunctionComponent = () => {
  const classes = useStyles()
  const router = useRouter()
  const { id } = router.query
  const missing = ClientRenderMeta.missing()
  const valuationStore = useValuationStore()
  const { data: defaultValuation } = valuationStore.getOrCreateBookingDefault()
  if (!defaultValuation) {
    return <span />
  }
  return (
    <Layout restricted={true}>
      <Card>
        <CardHeader title={"Client Details"} />
        <CardContent>
          <div className={classes.clientInfoContainer}>
            <Gv spacious>
              <Gh left>
                <EntityViewSingle
                  meta={ClientRenderMeta.create()}
                  getEntity={(data) => data.clients.find((c) => c.id === id) || missing}
                  useStream={useClientStream}
                  fields={["name", "phoneNumber", "email"]}
                  update={async () => undefined}
                  embed
                />
              </Gh>
              <Gh left>
                <div style={{ paddingLeft: "12px" }}>
                  <WithEntity
                    meta={ClientRenderMeta.create()}
                    useStream={useClientStream}
                    getEntity={(data) => getClient(data, `${id}`)}
                    component={ManagementRateEditor}
                    toComponentProps={(data) => ({
                      defaultValuation,
                      clientValuation: data?.bookingValuationByClientId.get(`${id}`),
                    })}
                  />
                </div>
              </Gh>

              <span />

              <Typography variant={"h6"} style={{ fontWeight: "normal" }}>
                Properties Owned
              </Typography>
              <EntityView
                tableProps={{ tableBodyClass: classes.realtyTable, dense: true }}
                embed
                fields={["name", "address"]}
                getParent={(data) =>
                  data.realties.map((r) => r.client).find((c) => c?.id === id) || missing
                }
                meta={RealtyCompositeRenderMeta.create()}
                useStream={useRealtyStream}
                getEntities={(data) => getRealties(data)?.filter((r) => r.client?.id === id)}
              />
            </Gv>
          </div>
        </CardContent>
      </Card>
    </Layout>
  )
}
export default ClientPage
