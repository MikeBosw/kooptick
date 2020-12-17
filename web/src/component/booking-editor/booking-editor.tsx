import React from "react"
import { makeStyles } from "@material-ui/core/styles"
import BookingComposite from "../../entity/booking-composite"
import Gv from "../grid/gv"
import EntityViewSingle from "../entity-view/entity-view-single"
import BookingCompositeRenderMeta from "../entity-render/booking-composite-render"
import Gh from "../grid/gh"
import { FormHelperText, Theme, Typography } from "@material-ui/core"
import NetIncomeFormulaEditableFeesView from "./net-income-formula-editable-fees-view"

const styles = (theme: Theme) => ({
  formHelperHeader: {
    color: theme.palette.text.primary,
  },
})

const useStyles = makeStyles(styles)

const BookingEditor: React.FunctionComponent<{ entity: BookingComposite }> = ({
  entity: booking,
}) => {
  const classes = useStyles()
  const statusInfo = () => {
    if (booking.status.toLowerCase().indexOf("book") >= 0) {
      return (
        <Gv squish>
          <FormHelperText className={classes.formHelperHeader}>
            This looks like a normal booking.
          </FormHelperText>
          <FormHelperText>{"Hostfully says it's not a cancellation or blocked."}</FormHelperText>
        </Gv>
      )
    }
    if (booking.status.toLowerCase().indexOf("cancel") >= 0) {
      return (
        <Gv squish>
          <FormHelperText error>This appears to be a cancellation.</FormHelperText>
          <FormHelperText>Hostfully does not report refunds.</FormHelperText>
          <FormHelperText>You may need to update the net income.</FormHelperText>
        </Gv>
      )
    }
    if (booking.status.toLowerCase().indexOf("archive") >= 0) {
      return (
        <Gv squish>
          <FormHelperText className={classes.formHelperHeader}>
            <b>If</b> this booking was a cancellation, {"Kooptick can't tell."}
          </FormHelperText>
          <FormHelperText>
            {"Hostfully doesn't report an archived booking's status."}
          </FormHelperText>
        </Gv>
      )
    }
    return (
      <Typography
        variant={"body2"}
      >{`Hostfully reports this booking as "${booking.status
          .toLowerCase()
          .replaceAll("_", " ")}."`}</Typography>
    )
  }
  return (
    <Gv>
      <Gh spread>
        <EntityViewSingle
          embed
          useStream={() => ({ data: booking, loading: false })}
          getEntity={() => booking}
          update={async () => undefined}
          fields={["range", "guest"]}
          meta={BookingCompositeRenderMeta.create()}
        />
        <Gv>{statusInfo()}</Gv>
      </Gh>
      <NetIncomeFormulaEditableFeesView booking={booking} />
    </Gv>
  )
}

export default BookingEditor
