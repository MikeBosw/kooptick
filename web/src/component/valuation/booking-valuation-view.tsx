import React from "react"
import BookingValuation from "../../entity/booking-valuation"
import { IconButton, Typography } from "@material-ui/core"
import Gh from "../grid/gh"
import {
  EditAttributes,
  EditAttributesOutlined,
  EditAttributesRounded,
  EditAttributesTwoTone,
  EditOutlined,
} from "@material-ui/icons"

const BookingValuationView: React.FunctionComponent<{ valuation: BookingValuation }> = ({
  valuation,
}) => {
  return (
    <Gh>
      <IconButton size={"small"} title={"Edit"} color={"primary"}>
        <EditOutlined />
      </IconButton>
      <Typography variant={"overline"}>{`${valuation}`}</Typography>
    </Gh>
  )
}

export default BookingValuationView
