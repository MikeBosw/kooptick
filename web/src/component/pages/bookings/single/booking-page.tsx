import React from "react"
import { useRouter } from "next/router"
import Layout from "../../../layout"
import { makeStyles } from "@material-ui/core/styles"
import { Card, CardContent, CardHeader, Theme } from "@material-ui/core"
import BookingCompositeRenderMeta from "../../../entity-render/booking-composite-render"
import { useValuationStore } from "../../../../lib/data/store/valuation-store-context"
import Gh from "../../../grid/gh"
import EntityViewSingle from "../../../entity-view/entity-view-single"
import ClientRenderMeta from "../../../entity-render/client-render"
import { useClientStream } from "../../../../lib/data/client-ops"
import Gv from "../../../grid/gv"
import { useLoadingEffect } from "../../../../lib/loading/loading-context"
import { useRealtyStream } from "../../../../lib/data/realty-ops"
import { asBookingComposite } from "../../../../entity/booking-composite"

const useStyles = makeStyles((theme: Theme) => ({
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
  useLoadingEffect("booking-page-single", !valuation, [!valuation])

  if (!valuation) {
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
                    const booking = data.realties
                      ?.filter((r) => r.bookings.find((b) => b.id === id))
                      .first()
                      ?.bookings.find((b) => b.id === id)
                    if (!booking) {
                      return missing
                    }
                    return asBookingComposite({ booking, valuation }, meta)
                  }}
                  useStream={useRealtyStream}
                  fields={["range", "guest", "bookingCostCents", "feeCentsByName"]}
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
