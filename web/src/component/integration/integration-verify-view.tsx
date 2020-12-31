import React from "react"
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
import { UnownedRealtiesView } from "../realties/realties-view"
import Gv from "../grid/gv"
import Gh from "../grid/gh"

export const IntegrationVerifyView: React.FunctionComponent = () => {
  const { data, loading: loadingImports } = useImportStream()
  const router = useRouter()
  const valuationStore = useValuationStore()
  const { data: defaultBookingValuation } = valuationStore.getOrCreateBookingDefault()
  const { data: defaultDisbursementValuation } = valuationStore.getOrCreateDisbursementDefault()
  const { data: defaultChargebackValuation } = valuationStore.getOrCreateChargebackDefault()
  const { data: realtyData } = useRealtyStream()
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
  const realtiesMissingClients = realtyData?.realties.filter((r) => !r.client) || []
  let statementAboutMissingOwners: string
  let questionAboutMissingOwners: string
  const numMissing = realtiesMissingClients.length
  if (numMissing === 0) {
    statementAboutMissingOwners = "Here are your properties and their owners."
    questionAboutMissingOwners = "Do you want to make any corrections?"
  } else if (numMissing === 1) {
    statementAboutMissingOwners = "There is one property missing an owner."
    questionAboutMissingOwners = "Which client owns this property?"
  } else {
    statementAboutMissingOwners = `There are ${numMissing} properties missing an owner.`
    questionAboutMissingOwners = "Which clients own these properties?"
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
            <UnownedRealtiesView />
          </Gv>
        )}
      </CardContent>
      {!unstarted && (
        <CardActions>
          <Grid container justify={"center"}>
            <Grid item>
              <Button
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
