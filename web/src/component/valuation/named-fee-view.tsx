import React from "react"
import BookingValuation from "../../entity/booking-valuation"
import {
  Card,
  CardContent,
  FormHelperText,
  Grid,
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
import { Add, EditRounded } from "@material-ui/icons"
import ContainedIconButton from "./contained-icon-button"
import Gh from "../grid/gh"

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

const NamedFeeView: React.FunctionComponent<{ valuation: BookingValuation }> = ({ valuation }) => {
  const classes = useStyles()
  return (
    <Card variant={"outlined"}>
      <Gv>
        <CardDescription>Would you like to change or add any common fees?</CardDescription>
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
                <TableCell className={classes.tightTableCell} align={"center"}>
                  <ContainedIconButton color={"secondary"}>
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

                        <TableCell className={classes.tightTableCell} align={"center"}>
                          <ContainedIconButton color={"secondary"}>
                            <EditRounded fontSize={"small"} />
                          </ContainedIconButton>
                        </TableCell>
                      </TableRow>
                    )
                  })}
              </TableBody>
            </Table>
            <Gh>
              <FormHelperText>
                These fees are used to calculate a booking{"'"}s income.
              </FormHelperText>
            </Gh>
          </Gv>
        </CardContent>
      </Gv>
    </Card>
  )
}

export default NamedFeeView
