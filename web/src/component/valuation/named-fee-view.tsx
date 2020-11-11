import React from "react"
import BookingValuation from "../../entity/booking-valuation"
import { Card, CardContent, InputAdornment, TextField } from "@material-ui/core"
import Gh from "../grid/gh"

import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"
import Gv from "../grid/gv"
import CardDescription from "./card-description"

const useStyles = makeStyles((theme: Theme) => ({
  valuationEditorCardContent: {
    paddingBottom: theme.spacing(),
    "&:last-child": {
      paddingBottom: theme.spacing(),
    },
  },

  textField: {
    marginTop: theme.spacing(),
    marginBottom: theme.spacing() * 2,
  },
  textInput: {
    fontSize: "0.925rem",
  },
  textInputReadOnly: {
    color: theme.palette.text.primary,
    fontSize: "0.925rem",
  },
}))

const NamedFeeView: React.FunctionComponent<{ valuation: BookingValuation }> = ({ valuation }) => {
  const classes = useStyles()
  return (
    <Card variant={"outlined"}>
      <Gv>
        <CardDescription>Here are the routine fees you have defined.</CardDescription>
        <CardContent className={classes.valuationEditorCardContent}>
          {valuation.namedFees
            .filter((n) => n.kind === "fee-kooptian")
            .map((f) => {
              if (f.kind !== "fee-kooptian") {
                return
              }
              return (
                <Gh left key={f.varName}>
                  <TextField
                    className={classes.textField}
                    size={"small"}
                    label={f.displayName}
                    variant={"outlined"}
                    value={f.expression}
                    multiline
                    inputProps={{
                      className: classes.textInput,
                    }}
                    InputProps={{
                      startAdornment: <InputAdornment position="start">$</InputAdornment>,
                    }}
                  />
                </Gh>
              )
            })}
        </CardContent>
      </Gv>
    </Card>
  )
}

export default NamedFeeView
