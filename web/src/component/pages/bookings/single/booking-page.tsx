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
import { toBookingComposite } from "../../../../entity/booking-composite"
import { useKooptianPrefs } from "../../../../lib/data/kooptian-ops"
import { useFreshBookingStream } from "../../../../lib/data/booking-ops"
import { createComputationContext } from "../../../../lib/invoice/booking-computation"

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
                    const client = realty?.client
                    if (!booking || !realty || !valuation || !client) {
                      return missing
                    }
                    return toBookingComposite(
                      {
                        booking,
                        valuation,
                        context: createComputationContext(
                          client,
                          realty.realty,
                          prefs,
                          booking,
                          valuation.netIncome.codeVersion || 0
                        ),
                        realty: realty.realty,
                      },
                      meta
                    )
                  }}
                  useStream={() => useFreshBookingStream()}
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
