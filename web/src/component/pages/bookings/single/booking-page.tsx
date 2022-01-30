import React from "react"
import { useRouter } from "next/router"
import Layout from "../../../layout"
import { makeStyles } from "@material-ui/core/styles"
import { Card, CardContent, CardHeader } from "@material-ui/core"
import BookingCompositeRenderMeta from "../../../entity-render/booking-composite-render"
import { useValuationStore } from "../../../../lib/data/store/valuation-store-context"
import Gh from "../../../grid/gh"
import EntityViewSingle from "../../../entity-view/entity-view-single"
import Gv from "../../../grid/gv"
import { useLoadingEffect } from "../../../../lib/loading/loading-context"
import { useRealtyStream } from "../../../../lib/data/realty-ops"
import { toBookingComposite } from "../../../../entity/booking-composite"
import { getCleaningFeeCents } from "../../../../entity/realty-composite"
import { useKooptianPrefs } from "../../../../lib/data/kooptian-ops"
import { beOrElse } from "../../../../lib/nulls"

const useStyles = makeStyles(() => ({
  bookingInfoContainer: {
    width: "60vw",
  },
}))

const BookingPage: React.FunctionComponent = () => {
  const classes = useStyles()
  const router = useRouter()
  const store = useValuationStore()
  const { data: valuation } = store.getOrCreateBookingDefault()
  const { id } = router.query
  const missing = BookingCompositeRenderMeta.missing()
  const { data: prefs } = useKooptianPrefs()
  useLoadingEffect("booking-page-single", { valuationLoading: !!valuation })

  if (!valuation || !prefs) {
    return <span />
  }

  const meta = BookingCompositeRenderMeta.create()
  return (
    <Layout restricted={true}>
      <Card>
        <CardHeader title={"Booking Details"} />
        <CardContent>
          <div className={classes.bookingInfoContainer}>
            <Gv>
              <Gh left>
                <EntityViewSingle
                  meta={meta}
                  getEntity={(data) => {
                    const realty = data.realties
                      ?.filter((r) => r.bookings.find((b) => b.id === id))
                      .first()
                    const booking = realty?.bookings.find((b) => b.id === id)
                    if (!booking || !realty || !valuation) {
                      return missing
                    }
                    const cleaningFeeCents =
                      getCleaningFeeCents(realty.realty) || prefs.realties.cleaningFeeCents
                    const vendorManagementRate = realty.client?.vendorManagementRate
                    return toBookingComposite(
                      {
                        booking,
                        valuation,
                        context: {
                          cleaningFeeCents,
                          managementRate: beOrElse(
                            vendorManagementRate,
                            prefs.clients.managementRate
                          ),
                        },
                        realty: realty.realty,
                      },
                      meta
                    )
                  }}
                  useStream={() => useRealtyStream("NOT_FOR_INVOICES")}
                  fields={["range", "guest", "guestPaymentCentsImaginary"]}
                  update={async () => undefined}
                  embed
                />
              </Gh>
            </Gv>
          </div>
        </CardContent>
      </Card>
    </Layout>
  )
}

export default BookingPage
