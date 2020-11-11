import React from "react"
import BookingValuation from "../../entity/booking-valuation"
import {
  Card,
  CardContent,
  FormHelperText,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TextField,
} from "@material-ui/core"
import Gh from "../grid/gh"
import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"
import Gv from "../grid/gv"
import CardDescription from "./card-description"

import CommonCss from "../../styles/Common.module.css"

const useStyles = makeStyles((theme: Theme) => ({
  valuationEditorCardContent: {
    paddingTop: 0,
    paddingBottom: theme.spacing(),
    "&:last-child": {
      paddingBottom: theme.spacing(),
    },
  },

  textField: {
    marginTop: theme.spacing(),
    marginBottom: theme.spacing() * 2,
  },
  textFieldNumeric: {
    width: theme.spacing() * 15,
  },
  textFieldLong: {
    width: theme.spacing() * 30,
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
        <CardDescription>Here are the common fees you have defined so far.</CardDescription>
        <Gh>
          <FormHelperText>
            {valuation.namedFees.filter((f) => f.kind === "fee-kooptian").length === 1
              ? "This fee"
              : "These fees"}{" "}
            can be edited.
          </FormHelperText>
        </Gh>
        <CardContent className={classes.valuationEditorCardContent}>
          <Table size={"small"} cellSpacing={0}>
            <TableBody>
              {valuation.namedFees
                .filter((n) => n.kind === "fee-kooptian")
                .map((f) => {
                  if (f.kind !== "fee-kooptian") {
                    return
                  }
                  return (
                    <TableRow key={f.varName}>
                      <TableCell className={CommonCss.noBorderBottom}>
                        <TextField
                          className={`${classes.textField} ${classes.textFieldNumeric}`}
                          size={"small"}
                          label={f.displayName}
                          variant={"outlined"}
                          value={f.expression}
                          type={"number"}
                          inputProps={{
                            className: classes.textInput,
                          }}
                          InputProps={{
                            startAdornment: <InputAdornment position="start">$</InputAdornment>,
                          }}
                        />
                      </TableCell>
                      <TableCell className={CommonCss.noBorderBottom}>
                        <TextField
                          className={`${classes.textField} ${classes.textFieldLong}`}
                          size={"small"}
                          label={"Description"}
                          variant={"outlined"}
                          value={f.description}
                          inputProps={{
                            className: classes.textInput,
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  )
                })}
            </TableBody>
          </Table>
        </CardContent>
      </Gv>
    </Card>
  )
}

export default NamedFeeView
