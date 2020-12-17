import React from "react"
import { makeStyles } from "@material-ui/core/styles"
import BookingComposite from "../../entity/booking-composite"
import Gv from "../grid/gv"
import EntityViewSingle from "../entity-view/entity-view-single"
import BookingCompositeRenderMeta from "../entity-render/booking-composite-render"
import Gh from "../grid/gh"
import { Typography } from "@material-ui/core"

const styles = () => ({
  layout: {},
})

const useStyles = makeStyles(styles)

const BookingEditor: React.FunctionComponent<{ entity: BookingComposite }> = ({
  entity: booking,
}) => {
  const classes = useStyles()
  const statusInfo = () => {
    if (booking.status.toLowerCase().indexOf("book") >= 0) {
      return (
        <Gv>
          <Typography variant={"body2"}>This looks like a normal booking.</Typography>
          <Typography variant={"body2"}>Hostfully does not report it as cancelled.</Typography>
        </Gv>
      )
    }
    if (booking.status.toLowerCase().indexOf("cancel") >= 0) {
      return (
        <Gv>
          <Typography variant={"body2"}>This appears to be a cancellation.</Typography>
          <Typography variant={"body2"}>Hostfully does not report refunds.</Typography>
          <Typography variant={"body2"}>You may need to update the net income.</Typography>
        </Gv>
      )
    }
    if (booking.status.toLowerCase().indexOf("archive") >= 0) {
      return (
        <Gv>
          <Typography
            variant={"body2"}
          >{`Hostfully reports this booking as "${booking.status
              .toLowerCase()
              .replaceAll("_", " ")}."`}</Typography>
          <Typography variant={"body2"}>
            {"Was this a normal booking? Cancelled? Blocked?"}
          </Typography>
          <Typography variant={"body2"}>{"Its original status is not reported."}</Typography>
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
    <Gv className={classes.layout}>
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
    </Gv>
  )
}

export default BookingEditor
