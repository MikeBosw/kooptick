import React from "react"
import makeStyles from "@mui/styles/makeStyles"
import BookingComposite from "../../entity/booking-composite"
import Gv from "../grid/gv"
import EntityViewSingle from "../entity-view/entity-view-single"
import BookingCompositeRenderMeta from "../entity-render/booking-composite-render"
import Gh from "../grid/gh"
import { FormHelperText, Theme, Typography } from "@mui/material"
import NetIncomeFormulaEditableFeesView from "./net-income-formula-editable-fees-view"
import InvoiceComposite from "../../entity/invoice-composite"
import { useUpdateInvoice } from "../../lib/data/invoice-ops"
import { useDefaultBookingValuationStream } from "../../lib/data/booking-valuation-ops"
import { timeRangeToDateStr } from "../../lib/time/time"
import { prettyPlatformName } from "../../entity/booking-valuation"
import { useDefaultInvoiceCurrency } from "../../lib/data/i18n-ops"

const styles = (theme: Theme) => ({
  formHelperHeader: {
    color: theme.palette.text.primary,
  },
})

const useStyles = makeStyles(styles)

const BookingEditor: React.FunctionComponent<{
  entity: BookingComposite
  invoice: InvoiceComposite
}> = ({ entity: booking, invoice }) => {
  const classes = useStyles()
  const updateInvoice = useUpdateInvoice()
  const { data: defaultBookingValuation } = useDefaultBookingValuationStream()
  const { data: currency } = useDefaultInvoiceCurrency()

  if (
    !defaultBookingValuation ||
    defaultBookingValuation.id === booking.valuation.id ||
    !currency
  ) {
    return (
      <Gv squish>
        <Gh>Loading, please wait.</Gh>
      </Gv>
    )
  }

  const onSave = async (newBooking: BookingComposite) => {
    await updateInvoice(invoice, {
      ...invoice,
      bookings: invoice.bookings.map((b) => (b.id === newBooking.id ? newBooking : b)),
    })
  }
  const statusInfo = () => {
    if (booking.status.toLowerCase().indexOf("book") >= 0) {
      return (
        <Gv squish>
          <Gh right>
            <FormHelperText className={classes.formHelperHeader}>
              This one looks like a normal booking.
            </FormHelperText>
          </Gh>
          <Gh right>
            <FormHelperText>
              {"Hostfully says it's not a cancellation (or blocked)."}
            </FormHelperText>
          </Gh>
        </Gv>
      )
    }
    if (booking.status.toLowerCase().indexOf("cancel") >= 0) {
      return (
        <Gv squish>
          <Gh right>
            <FormHelperText error>This appears to be a cancellation.</FormHelperText>
          </Gh>
          <Gh right>
            <FormHelperText>Hostfully does not report refunds.</FormHelperText>
          </Gh>
          <Gh right>
            <FormHelperText>You may need to edit the fees or income.</FormHelperText>
          </Gh>
        </Gv>
      )
    }
    if (booking.status.toLowerCase().indexOf("archive") >= 0) {
      return (
        <Gv squish>
          <Gh right>
            <Typography
              variant={"body2"}
            >{`Per Hostfully, the booking's status is currently "${booking.status
                .toLowerCase()
                .replaceAll("_", " ")}."`}</Typography>
          </Gh>
          <div>&nbsp;</div>
          <Gh right>
            <FormHelperText className={classes.formHelperHeader}>
              <b>If</b> this booking was a cancellation, {"Kooptick can't tell."}
            </FormHelperText>
          </Gh>
          <Gh right>
            <FormHelperText>
              {"Hostfully doesn't report whether the booking was cancelled."}
            </FormHelperText>
          </Gh>
        </Gv>
      )
    }
    return (
      <Typography variant={"body2"}>
        {`Per Hostfully, the booking's status is currently "${booking.status
          .toLowerCase()
          .replaceAll("_", " ")}."`}
      </Typography>
    )
  }
  return (
    <Gv>
      <span />
      <Gh>
        <Typography style={{ fontWeight: "normal" }}>
          Changes made to this booking do not affect other bookings.
        </Typography>
      </Gh>
      <span />
      <Gh spread>
        <EntityViewSingle
          embed
          squish
          useStream={() => ({ data: booking, loading: false })}
          getEntity={() => booking}
          update={async () => undefined}
          fields={["realty", "range", "guest"]}
          meta={BookingCompositeRenderMeta.builder(currency)
            .withRender("range", (value: BookingComposite["range"], entity) => {
              return (
                <Typography variant={"body2"} key={`${entity.id}-range`}>
                  {timeRangeToDateStr(value)}
                </Typography>
              )
            })
            .build()}
        />
        <div style={{ width: "100%" }}>
          <Gh right>
            <Typography variant={"body2"}>
              Platform:{" "}
              {prettyPlatformName(
                booking.context.platform,
                booking.valuation.netIncome.codeVersion || 0
              )}
              .
            </Typography>
          </Gh>
          <p />
          <Gh right>{statusInfo()}</Gh>
        </div>
      </Gh>
      <NetIncomeFormulaEditableFeesView booking={booking} onSave={onSave} />
    </Gv>
  )
}

export default BookingEditor
