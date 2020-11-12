import React, { useState } from "react"
import BookingValuation, { KooptianFee } from "../../entity/booking-valuation"
import {
  Card,
  CardContent,
  FormHelperText,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Theme,
  Typography,
} from "@material-ui/core"
import { makeStyles } from "@material-ui/core/styles"
import Gv from "../grid/gv"
import CardDescription from "./card-description"
import { Add } from "@material-ui/icons"
import ContainedIconButton from "./contained-icon-button"
import Gh from "../grid/gh"
import EditClearWidget from "./edit-clear-widget"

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
  textFieldShort: {
    width: theme.spacing() * 12,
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

  tightTableCell: {
    paddingTop: theme.spacing(),
    paddingBottom: theme.spacing(),
    paddingLeft: 0,
    paddingRight: 0,
  },
  tightTableHeadCell: {
    paddingTop: theme.spacing(),
    paddingBottom: 0,
    paddingLeft: 0,
    paddingRight: 0,
    verticalAlign: "bottom",
  },
}))

const NamedFeesView: React.FunctionComponent<{ valuation: BookingValuation }> = ({ valuation }) => {
  const classes = useStyles()
  const [feeToEdit, setFeeToEdit] = useState<KooptianFee | undefined>()
  const onAddClick = () => {
    return
  }
  const onSave = () => {
    return
  }
  const onClear = () => {
    setFeeToEdit(undefined)
  }
  return (
    <Card variant={"outlined"}>
      <Gv>
        <CardDescription>Would you like to change or add any standard fees?</CardDescription>
        <CardContent className={classes.valuationEditorCardContent}>
          <Gv>
            <Table size={"small"} cellSpacing={0}>
              <TableHead>
                <TableCell className={classes.tightTableHeadCell} align={"center"}>
                  <Typography variant={"overline"}>Name</Typography>
                </TableCell>
                <TableCell className={classes.tightTableHeadCell} align={"center"}>
                  <Typography variant={"overline"}>Amount</Typography>
                </TableCell>
                <TableCell className={classes.tightTableCell} align={"right"}>
                  <ContainedIconButton onClick={() => onAddClick()} color={"secondary"}>
                    <Add />
                  </ContainedIconButton>
                </TableCell>
              </TableHead>
              <TableBody>
                {valuation.namedFees
                  .filter((n) => n.kind === "fee-kooptian")
                  .map((f) => {
                    if (f.kind !== "fee-kooptian") {
                      return
                    }
                    return (
                      <TableRow key={f.varName}>
                        <TableCell className={classes.tightTableCell} align={"center"}>
                          <Typography variant={"body2"}>{f.displayName}</Typography>
                        </TableCell>
                        <TableCell className={classes.tightTableCell} align={"center"}>
                          <Typography variant={"body2"}>${f.expression}</Typography>
                        </TableCell>
                        <TableCell className={classes.tightTableCell} align={"right"}>
                          <div style={{ verticalAlign: "center" }}>
                            <EditClearWidget
                              isEditing={feeToEdit === f}
                              onBeginToEdit={() => setFeeToEdit(f)}
                              onSave={onSave}
                              onClear={onClear}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
              </TableBody>
            </Table>
            <Gh>
              <FormHelperText>
                These are the routine fees that apply to most bookings.
              </FormHelperText>
            </Gh>
          </Gv>
        </CardContent>
      </Gv>
    </Card>
  )
}

export default NamedFeesView
