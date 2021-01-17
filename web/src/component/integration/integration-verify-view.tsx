import React, { useEffect, useState } from "react"
import { useImportStream } from "../../lib/data/integration-ops"
import { useRouter } from "next/router"
import { Button, Card, CardContent, CardHeader, Typography } from "@material-ui/core"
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
import RealtyComposite, {
  RealtyCompositeMeta,
  toRealtyComposite,
} from "../../entity/realty-composite"
import { useKooptian } from "../../lib/auth/auth-context"
import { useAlerts } from "../../lib/alerts/alerts-context"

export const IntegrationVerifyView: React.FunctionComponent<{ asSettings?: boolean }> = ({
  asSettings,
}) => {
  const { data, loading: loadingImports } = useImportStream()
  const router = useRouter()
  const valuationStore = useValuationStore()
  const { data: defaultBookingValuation } = valuationStore.getOrCreateBookingDefault()
  const { data: defaultDisbursementValuation } = valuationStore.getOrCreateDisbursementDefault()
  const { data: defaultChargebackValuation } = valuationStore.getOrCreateChargebackDefault()
  const { data: realtyData } = useRealtyStream("NOT_FOR_INVOICES")
  const meta = RealtyCompositeMeta.create()
  const realtiesMissingClients: readonly RealtyComposite[] = (
    realtyData?.realties.filter((r) => !r.realty.archived && !r.client) || []
  ).map((r) => {
    return toRealtyComposite(r.realty, r.client, meta)
  })
  const [complete, setComplete] = useState(!!realtyData && !realtiesMissingClients.length)
  const [numChosen, setNumChosen] = useState(0)
  const [stateByRealty] = useState(
    new Map(realtiesMissingClients.map((r) => [r.id, NO_MODIFICATION]))
  )
  const [saving, setSaving] = useState(false)
  const [transitionStarted, setTransitionStarted] = useState(false)
  const kooptian = useKooptian()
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
  useEffect(() => {
    if (!saving) {
      return
    }
    if (transitionStarted) {
      return
    }
    console.log("user-initiated completion detected; moving to next onboarding phase")
    setTransitionStarted(true)
    router.push("/onboard/accounting").then()
  }, [saving, realtiesMissingClients, transitionStarted])
  const { alerter } = useAlerts()
  const [didAlert, setDidAlert] = useState(false)
  useEffect(() => {
    if (didAlert) {
      return
    }
    setDidAlert(true)
    if (kooptian.username === "mb@kooptick.com" || kooptian.username === "hadius@gmail.com") {
      alerter.tellKooptian(
        "TD: mention any clients whose commission rates are unspecified.\nTD: mention any realties whose cleaning fees are unspecified."
      )
    }
  })

  const numMissing = realtiesMissingClients.length
  if (loading || !realtyData || !kooptian) {
    return <span />
  }
  if (asSettings && numMissing === 0) {
    return <span />
  }
  const unstarted = !loading && !data?.import?.state
  let statementAboutMissingOwners: string
  let questionAboutMissingOwners: string
  if (numMissing === 0) {
    statementAboutMissingOwners = "Here are your properties and their owners."
    questionAboutMissingOwners = ""
  } else if (numMissing === 1) {
    statementAboutMissingOwners = "One property is missing an owner."
    questionAboutMissingOwners = "Which client owns this property?"
  } else {
    statementAboutMissingOwners = `${numMissing} properties are missing an owner.`
    questionAboutMissingOwners = "Which client owns each property?"
  }
  const finalCommentAboutMissingOwners = numMissing
    ? "Or, you can update this later on the Hostfully side."
    : ""
  const onRealtyStateChange = (realty: RealtyComposite, state: RealtyModificationState) => {
    stateByRealty.set(realty.id, state)
    const newNumChosen = Array.from(stateByRealty.entries()).filter(
      ([, { archived, client }]) => archived || !!client
    ).length
    const completed = newNumChosen === numMissing
    setComplete(completed)
    setNumChosen(newNumChosen)
  }
  const title = asSettings ? "Manage Unowned Properties" : "Verify Integration"
  const subheader = asSettings ? "" : "Step 2 out of 3"

  return (
    <Card>
      <CardHeader title={title} subheader={subheader} />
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
              <Typography>{statementAboutMissingOwners}</Typography>
            </Gh>
            <Gh>
              <Typography>{questionAboutMissingOwners}</Typography>
            </Gh>
            <Gh>
              <Typography>{finalCommentAboutMissingOwners}</Typography>
            </Gh>
            <UnownedRealtiesView onUpdate={onRealtyStateChange} />
            <Gh>
              {!asSettings && (
                <Button
                  disabled={saving}
                  onClick={() => {
                    router.push("/onboard/accounting").then()
                  }}
                  color={!complete ? "primary" : "secondary"}
                  variant={"contained"}
                >
                  {asSettings ? "Save" : complete ? "Complete" : "Not Now"}
                </Button>
              )}
            </Gh>
            <Gh>
              {asSettings && (
                <Typography variant={"overline"}>
                  {numChosen > 0 ? (
                    `${numChosen} unsaved change${numChosen !== 1 ? "s" : ""}`
                  ) : (
                    <span>&nbsp;</span>
                  )}
                </Typography>
              )}
            </Gh>
          </Gv>
        )}
      </CardContent>
    </Card>
  )
}
