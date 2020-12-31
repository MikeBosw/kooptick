import React, { useState } from "react"
import { useImportStream } from "../../lib/data/integration-ops"
import { useRouter } from "next/router"
import {
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Grid,
  Typography,
} from "@material-ui/core"
import { KtLink } from "../kt-link"
import { useLoadingEffect } from "../../lib/loading/loading-context"
import { useValuationStore } from "../../lib/data/store/valuation-store-context"
import { useRealtyStream } from "../../lib/data/realty-ops"
import {
  NO_MODIFICATION,
  RealtyModificationState,
  UnownedRealtiesView,
} from "../realties/realties-view"
import Gv from "../grid/gv"
import Gh from "../grid/gh"
import RealtyComposite from "../../entity/realty-composite"

export const IntegrationVerifyView: React.FunctionComponent = () => {
  const { data, loading: loadingImports } = useImportStream()
  const router = useRouter()
  const valuationStore = useValuationStore()
  const { data: defaultBookingValuation } = valuationStore.getOrCreateBookingDefault()
  const { data: defaultDisbursementValuation } = valuationStore.getOrCreateDisbursementDefault()
  const { data: defaultChargebackValuation } = valuationStore.getOrCreateChargebackDefault()
  const { data: realtyData } = useRealtyStream()
  const realtiesMissingClients = realtyData?.realties.filter((r) => !r.client) || []
  const [complete, setComplete] = useState(!!realtiesMissingClients.length)
  const [stateByRealty] = useState(
    new Map(realtiesMissingClients.map((r) => [r.realty.id, NO_MODIFICATION]))
  )

  const loading =
    loadingImports ||
    !defaultBookingValuation ||
    !defaultDisbursementValuation ||
    !defaultChargebackValuation
  useLoadingEffect("integration-verify-view", loading, [
    loadingImports,
    defaultBookingValuation,
    defaultDisbursementValuation,
    defaultChargebackValuation,
  ])

  if (loading || !realtyData) {
    return <span />
  }

  const unstarted = !loading && !data?.id
  let statementAboutMissingOwners: string
  let questionAboutMissingOwners: string
  const numMissing = realtiesMissingClients.length
  if (numMissing === 0) {
    statementAboutMissingOwners = "Here are your properties and their owners."
    questionAboutMissingOwners = "Do you want to make any corrections?"
  } else if (numMissing === 1) {
    statementAboutMissingOwners = "One property is missing an owner."
    questionAboutMissingOwners = "Which client owns this property?"
  } else {
    statementAboutMissingOwners = `${numMissing} properties are missing an owner.`
    questionAboutMissingOwners = "Which client owns which properties?"
  }
  const onRealtyStateChange = (realty: RealtyComposite, state: RealtyModificationState) => {
    stateByRealty.set(realty.id, state)
    const completed = Array.from(stateByRealty.entries()).every(
      ([, { archived, client }]) => archived || !!client
    )
    setComplete(completed)
  }

  return (
    <Card>
      <CardHeader title={"Verify Integration"} subheader={"Step 2 out of 3"} />
      <CardContent>
        {unstarted ? (
          <div>
            <Typography>
              First, <KtLink href={"/onboard/start"}>import bookings</KtLink> from Hostfully.
            </Typography>
          </div>
        ) : (
          <Gv spacious>
            <Gh>
              <Typography>Your Hostfully import has completed.</Typography>
            </Gh>
            <Gh>
              <Typography>{statementAboutMissingOwners}</Typography>
            </Gh>
            <Gh>
              <Typography>{questionAboutMissingOwners}</Typography>
            </Gh>
            <UnownedRealtiesView onUpdate={onRealtyStateChange} />
          </Gv>
        )}
      </CardContent>
      {!unstarted && (
        <CardActions>
          <Grid container justify={"center"}>
            <Grid item>
              <Button
                disabled={!complete}
                onClick={() => router.push("/onboard/accounting")}
                color={"secondary"}
                variant={"contained"}
              >
                Continue
              </Button>
            </Grid>
          </Grid>
        </CardActions>
      )}
    </Card>
  )
}
