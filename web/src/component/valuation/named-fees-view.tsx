import React, { RefObject, useEffect, useRef, useState } from "react"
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
  TextField,
  Theme,
  Typography,
} from "@material-ui/core"
import { makeStyles } from "@material-ui/core/styles"
import Gv from "../grid/gv"
import CardDescription from "./card-description"
import { Add } from "@material-ui/icons"
import ContainedIconButton from "./contained-icon-button"
import Gh from "../grid/gh"
import DatumActionWidget from "./datum-action-widget"
import Focusable from "./focusable"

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
    width: theme.spacing() * 8,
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
  textInputLikeTypography: {
    fontSize: "0.875rem",
    textAlign: "center",
    marginTop: theme.spacing() * 0.5,
    paddingTop: theme.spacing() * 0.875,
    paddingBottom: theme.spacing(),
    color: theme.palette.text.primary,
  },
  textFieldShimToMakeSizeConsistent: {
    marginLeft: theme.spacing() * 1.625,
    marginRight: theme.spacing() * 1.625,
    borderLeft: "1px solid transparent",
    borderRight: "1px solid transparent",
  },
  tightTableCell: {
    paddingTop: theme.spacing(),
    paddingBottom: theme.spacing(),
    paddingLeft: 0,
    paddingRight: 0,
    "&:last-child": {
      paddingTop: theme.spacing(),
      paddingBottom: theme.spacing(),
      paddingLeft: 0,
      paddingRight: 0,
    },
  },
  tightTableHeadCell: {
    paddingTop: theme.spacing(),
    paddingBottom: 0,
    paddingLeft: 0,
    paddingRight: 0,
    verticalAlign: "bottom",
    "&:last-child": {
      paddingTop: theme.spacing(),
      paddingBottom: 0,
      paddingLeft: 0,
      paddingRight: 0,
      verticalAlign: "bottom",
    },
  },
}))

const NamedFeesView: React.FunctionComponent<{ valuation: BookingValuation }> = ({ valuation }) => {
  const classes = useStyles()
  const [feeToEdit, setFeeToEdit] = useState<KooptianFee | undefined>()
  const nameTextFieldRef = useRef(null)
  const amountTextFieldRef = useRef(null)
  const [needsFocus, setNeedsFocus] = useState<{ target: RefObject<Focusable>; cursor?: number }>()
  useEffect(() => {
    if (!needsFocus) {
      return
    }
    const current = needsFocus.target.current
    if (!current) {
      return
    }
    current.focus()
    const cursor = needsFocus.cursor
    if (cursor !== undefined) {
      current.setSelectionRange(cursor, cursor)
    }
    setNeedsFocus(undefined)
  }, [needsFocus, needsFocus?.target.current])
  const onAddClick = () => {
    return
  }
  const startEditing = (f: KooptianFee, field?: "name" | "amount") => {
    setFeeToEdit(f)
    if (field === undefined) {
      return
    }
    setNeedsFocus({
      target: field === "name" ? nameTextFieldRef : amountTextFieldRef,
    })
  }
  const onSave = () => {
    setFeeToEdit(undefined)
  }
  const onCancel = () => {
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
                <TableRow>
                  <TableCell className={classes.tightTableHeadCell} align={"center"}>
                    <Typography variant={"overline"}>Name</Typography>
                  </TableCell>
                  <TableCell className={classes.tightTableHeadCell} align={"center"}>
                    <Typography variant={"overline"}>$ Amount</Typography>
                  </TableCell>
                  <TableCell className={classes.tightTableCell} align={"right"}>
                    <ContainedIconButton onClick={() => onAddClick()} color={"secondary"}>
                      <Add />
                    </ContainedIconButton>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {valuation.namedFees
                  .filter((n) => n.kind === "fee-kooptian")
                  .map((f) => {
                    if (f.kind !== "fee-kooptian") {
                      return
                    }
                    const isEditingThis = feeToEdit === f
                    return (
                      <TableRow key={f.varName}>
                        <TableCell className={classes.tightTableCell} align={"center"}>
                          <TextField
                            size={"small"}
                            variant={"outlined"}
                            value={f.displayName}
                            inputProps={{ className: classes.textInputLikeTypography }}
                            InputProps={{}}
                            inputRef={isEditingThis ? nameTextFieldRef : undefined}
                            onFocus={() => {
                              startEditing(f)
                            }}
                          />
                        </TableCell>
                        <TableCell className={classes.tightTableCell} align={"center"}>
                          <TextField
                            size={"small"}
                            variant={"outlined"}
                            value={f.expression}
                            className={`${classes.textFieldShort}`}
                            inputProps={{ className: classes.textInputLikeTypography }}
                            InputProps={{}}
                            inputRef={isEditingThis ? amountTextFieldRef : undefined}
                            onFocus={() => {
                              startEditing(f)
                            }}
                          />
                        </TableCell>
                        <TableCell className={classes.tightTableCell} align={"right"}>
                          <div style={{ verticalAlign: "center" }}>
                            <DatumActionWidget
                              isEditing={isEditingThis}
                              onBeginToEdit={() => startEditing(f, "amount")}
                              onSave={onSave}
                              onCancel={onCancel}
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
