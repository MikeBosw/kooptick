import React from "react"
import { useImportStream } from "../../lib/data/integration-ops"
import { Button, Card, CardContent, CardHeader, Typography } from "@material-ui/core"
import { KtLink } from "../kt-link"
import { useLoadingEffect } from "../../lib/loading/loading-context"
import { useValuationStore } from "../../lib/data/store/valuation-store-context"
import {
  KooptianRealties,
  RealtyClientCheck,
  useRealtyClientCheckStream,
} from "../../lib/data/realty-ops"
import { UnownedRealtiesView } from "../realties/realties-view"
import Gv from "../grid/gv"
import Gh from "../grid/gh"
import RealtyComposite from "../../entity/realty-composite"
import { useKooptian } from "../../lib/auth/auth-context"
import { useLoadingRouterWithLoadingKey } from "../../lib/route/loading-router"
import { getRealties } from "../../lib/ktg/ktg-realty"
import EntityView from "../entity-view/entity-view"
import RealtyCompositeRenderMeta from "../entity-render/realty-render"
import { useFreshBookingStream } from "../../lib/data/booking-ops"

export const IntegrationVerifyView: React.FunctionComponent<{ asSettings?: boolean }> = ({
  asSettings,
}) => {
  const { data, loading: loadingImports } = useImportStream()
  const router = useLoadingRouterWithLoadingKey("integration-verify-view-to-next-onboard-phase")
  const valuationStore = useValuationStore()
  const { data: defaultBookingValuation } = valuationStore.getOrCreateBookingDefault()
  const { data: defaultDisbursementValuation } = valuationStore.getOrCreateDisbursementDefault()
  const { data: defaultChargebackValuation } = valuationStore.getOrCreateChargebackDefault()
  const { data: realtyData } = useRealtyClientCheckStream()
  const meta = RealtyCompositeRenderMeta.create()
  const realtiesMissingClients: RealtyClientCheck["realties"] =
    realtyData?.realties.filter((r) => !r.client_id) || []
  const complete = !!realtyData && !realtiesMissingClients.length
  const kooptian = useKooptian()
  const loading =
    loadingImports ||
    !defaultBookingValuation ||
    !defaultDisbursementValuation ||
    !defaultChargebackValuation
  if (!asSettings) {
    useLoadingEffect("integration-verify-view", {
      loadingImports,
      stillNoDefaultBookingValuation: !!defaultBookingValuation,
      stillNoDefaultDisbursementValuation: !!defaultDisbursementValuation,
      stillNoDefaultChargebackValuation: !!defaultChargebackValuation,
    })
  }

  const numMissing = realtiesMissingClients.length
  if (loading || !realtyData || !kooptian) {
    return <span />
  }
  if (asSettings && numMissing === 0) {
    return <span />
  }
  const unstarted = !loading && !data?.import
  const subheader = asSettings ? "" : "Step 2 out of 3"

  return (
    <Card>
      <CardHeader title={"Review Integration"} subheader={subheader} />
      <CardContent>
        {unstarted ? (
          <div>
            <Typography>
              First, <KtLink href={"/onboard/start"}>import bookings</KtLink> from Hostfully.
            </Typography>
          </div>
        ) : (
          <Gv spacious>
            {numMissing && (
              <Gh>
                <Typography>
                  Out of {realtyData.realties.length} properties, {numMissing}{" "}
                  {numMissing === 1 ? "is" : "are"} missing an owner.
                </Typography>
              </Gh>
            )}
            {numMissing && (
              <Gh>
                <Typography>
                  {`To change this, you'll need to update ${
                    numMissing === 1 ? "it" : "them"
                  } in Hostfully.`}
                </Typography>
              </Gh>
            )}
            {numMissing ? (
              <UnownedRealtiesView />
            ) : (
              !asSettings && (
                <EntityView<RealtyComposite, KooptianRealties>
                  useStream={() => useFreshBookingStream()}
                  getEntities={(d) => getRealties(d)?.filter((r) => !r.archived && !!r.client)}
                  fields={["name", "client"]}
                  meta={meta}
                  embed
                  untitled
                  onRowClick={() => undefined}
                />
              )
            )}
            <Gh>
              {!asSettings && (
                <Button
                  onClick={() => {
                    router.goToRoute("/onboard/accounting", "on-click")
                  }}
                  color={!complete ? "primary" : "secondary"}
                  variant={"contained"}
                >
                  Continue
                </Button>
              )}
            </Gh>
          </Gv>
        )}
      </CardContent>
    </Card>
  )
}
