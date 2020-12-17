import React from "react"
import { makeStyles } from "@material-ui/core/styles"
import BookingComposite from "../../entity/booking-composite"
import Gv from "../grid/gv"
import EntityViewSingle from "../entity-view/entity-view-single"
import BookingCompositeRenderMeta from "../entity-render/booking-composite-render"
import Gh from "../grid/gh"

const styles = () => ({
  layout: {},
})

const useStyles = makeStyles(styles)

const BookingEditor: React.FunctionComponent<{ entity: BookingComposite }> = ({
  entity: booking,
}) => {
  const classes = useStyles()
  return (
    <Gv className={classes.layout}>
      <Gh left>
        <EntityViewSingle
          embed
          useStream={() => ({ data: booking, loading: false })}
          getEntity={() => booking}
          update={async () => undefined}
          fields={["range", "guest"]}
          meta={BookingCompositeRenderMeta.create()}
        />
      </Gh>
    </Gv>
  )
}

export default BookingEditor
