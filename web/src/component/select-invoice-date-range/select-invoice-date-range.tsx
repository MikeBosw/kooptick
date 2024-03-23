import { Moment } from "moment"
import moment from "moment-timezone"
import React, { Dispatch, SetStateAction, useEffect, useState } from "react"
import Client from "../../entity/client"
import BookingComposite from "../../entity/booking-composite"
import {
  Autocomplete,
  Card,
  CardContent,
  CardHeader,
  Collapse,
  FormControlLabel,
  Radio,
  RadioGroup,
  TextField,
  Theme,
  Typography,
} from "@mui/material"
import Gv from "../grid/gv"
import Gh from "../grid/gh"
import { DateRangePicker } from "react-dates"
import ContainedTextButton from "../contained-text-button"
import makeStyles from "@mui/styles/makeStyles"
import { ifPlural } from "../../lib/text/text"
import { useClientStream } from "../../lib/data/client-ops"
import ContainedIconButton from "../contained-icon-button"
import { Clear, DeleteSweep } from "@mui/icons-material"
import { useInvoiceCount } from "../../lib/data/invoice-ops"
import { useKooptianTimeZone } from "../../lib/data/kooptian-ops"
import { DEFAULT_TIME_ZONE, getNow, normalizeToYearMonthDate } from "../../lib/time/time"

const styles = (theme: Theme) => ({
  createInvoicesCard: {
    minHeight: theme.spacing(35),
    width: theme.spacing(75),
  },
  dateRangePickerContainer: {
    width: theme.spacing(75),
  },
  createInvoicesCardNoobie: {
    minHeight: theme.spacing(35),
    width: theme.spacing(60),
  },
  dateRangePickerContainerNoobie: {
    width: theme.spacing(60),
  },
  createInvoicesCardContent: {
    minHeight: theme.spacing(20),
  },
})

const useStyles = makeStyles(styles)

const SelectBookingKindView: React.FunctionComponent<{
  doIncludeCancellations: boolean
  setDoIncludeCancellations: (value: boolean) => void
}> = ({ doIncludeCancellations, setDoIncludeCancellations }) => {
  return (
    <Gv>
      <span />
      <RadioGroup>
        <FormControlLabel
          control={<Radio />}
          label={"Include cancellations"}
          checked={doIncludeCancellations}
          onClick={() => setDoIncludeCancellations(true)}
        />
        <FormControlLabel
          control={<Radio />}
          label={"Exclude cancellations"}
          checked={!doIncludeCancellations}
          onClick={() => setDoIncludeCancellations(false)}
        />
      </RadioGroup>
    </Gv>
  )
}

const SelectClientView: React.FunctionComponent<{
  setClients: (value: ReadonlyArray<Client>) => void
}> = ({ setClients }) => {
  const { data } = useClientStream("exclude_disabled")
  const [selection, setSelection] = useState<ReadonlyMap<string, Client>>(new Map<string, Client>())
  const [fadingIn, setFadingIn] = useState<ReadonlyMap<string, Client>>(new Map<string, Client>())
  const [fadingOut, setFadingOut] = useState<ReadonlyMap<string, Client>>(new Map<string, Client>())
  const [masked, setMasked] = useState<ReadonlyMap<string, Client>>(new Map<string, Client>())
  useEffect(() => {
    setClients(Array.from(selection.values()))
  }, [selection])
  useEffect(() => {
    if (!fadingIn.size) {
      return
    }
    setFadingIn(new Map())
  }, [fadingIn])
  useEffect(() => {
    const clearAnimationState = () => {
      const copy = new Map(selection)
      fadingOut.forEach((c) => copy.delete(c.id))
      setSelection(copy)
      setFadingOut(new Map())
      setMasked(new Map())
    }
    if (masked.size > fadingOut.size) {
      // nuke all the animation state because this is a bug in the animation logic
      clearAnimationState()
    }
    if (!masked.size || masked.size < fadingOut.size) {
      return
    }
    clearAnimationState()
  }, [masked, fadingOut, selection])
  if (!data) {
    return <span />
  }
  const { clients: all } = data
  const clients = all.filter((c) => !selection.has(c.id))
  const addClient = (client: Client) => {
    if (fadingOut.size) {
      return
    }
    setSelection(new Map(selection).set(client.id, client))
    setFadingIn(new Map(fadingIn).set(client.id, client))
  }
  const removeClient = (client: Client) => {
    if (fadingOut.size) {
      return
    }
    setFadingOut(new Map(fadingOut).set(client.id, client))
  }
  const clearSelection = () => {
    if (fadingOut.size) {
      return
    }
    setFadingOut(new Map(selection))
  }
  return (
    <Gv>
      <span />
      <Gh>
        <Autocomplete
          style={{ width: "13em" }}
          renderInput={(props) => {
            return (
              <TextField
                {...props}
                InputLabelProps={{ shrink: true }}
                label={"Client Filter"}
                placeholder={`${
                  selection.size === 0
                    ? "All clients"
                    : selection.size === 1
                      ? "1 client"
                      : `${selection.size} clients`
                } selected.`}
                variant={"outlined"}
                size={"small"}
              />
            )
          }}
          options={[...clients]}
          getOptionLabel={(c) => c.name}
          isOptionEqualToValue={() => false}
          blurOnSelect
          value={null}
          onChange={(_, value) => {
            if (value) {
              addClient(value)
            }
          }}
        />
        <Gh right squish>
          <ContainedIconButton
            wee
            color={"secondary"}
            style={selection.size > 1 ? {} : { visibility: "hidden" }}
            onClick={clearSelection}
          >
            <DeleteSweep fontSize={"small"} />
          </ContainedIconButton>
        </Gh>
      </Gh>
      <Gv squish>
        {Array.from(selection.values()).map((client) => (
          <Collapse
            key={client.id}
            in={!fadingIn.has(client.id) && !fadingOut.has(client.id)}
            onExited={(evt) => {
              console.log("onExited for", { c: client, evt })
              setMasked(new Map(masked).set(client.id, client))
            }}
          >
            <div style={{ paddingBottom: "0.5em" }}>
              <Gh spread>
                <Typography>{client.name}</Typography>
                <Gh right squish>
                  <ContainedIconButton wee color={"secondary"} onClick={() => removeClient(client)}>
                    <Clear fontSize={"small"} />
                  </ContainedIconButton>
                </Gh>
              </Gh>
            </div>
          </Collapse>
        ))}
      </Gv>
    </Gv>
  )
}

export type SelectInvoiceDateRangeProps = {
  startDate: Moment | null
  endDate: Moment | null
  setStartDate: Dispatch<SetStateAction<Moment | null>>
  setEndDate: Dispatch<SetStateAction<Moment | null>>
  bookingsInRange: ReadonlyMap<Client, readonly BookingComposite[]>
  loading: boolean
  clientState?: {
    clients: ReadonlyArray<Client>
    setClients: (value: ReadonlyArray<Client>) => void
  }
  cancellationState: {
    doIncludeCancellations: boolean
    setDoIncludeCancellations: (value: boolean) => void
  }
}

export const SelectInvoiceDateRange: React.FunctionComponent<
  SelectInvoiceDateRangeProps & {
    onConfirm: () => void
    title: string
    subtitle?: string
    confirmButtonText: string
  }
> = ({
  startDate,
  endDate,
  setStartDate,
  setEndDate,
  bookingsInRange,
  loading,
  onConfirm,
  title,
  subtitle,
  confirmButtonText,
  clientState,
  cancellationState,
}) => {
  const classes = useStyles()
  const { data: timeZoneMaybe } = useKooptianTimeZone(DEFAULT_TIME_ZONE)
  const { data: invoiceCount } = useInvoiceCount({
    where: { reportable: { _eq: true }, deleted: { _eq: false } },
  })
  const [focusedInput, setFocusedInput] = useState<"startDate" | "endDate" | null>(null)
  const timeZone = timeZoneMaybe || DEFAULT_TIME_ZONE
  const initialVisibleMonth = () => {
    if (focusedInput === "endDate") {
      return endDate || getNow(timeZone).startOf("month")
    } else {
      return startDate || getNow(timeZone).subtract(1, "week").startOf("month")
    }
  }
  const numBookings = Array.from(bookingsInRange)
    .map(([, b]) => b.length)
    .reduce((a, b) => a + b, 0)
  const selected = startDate && endDate
  const clients = clientState?.clients || []
  const setClients = clientState?.setClients || (() => undefined)
  const clientsText =
    clients.length === 1
      ? "1 client"
      : clients.length === 0
        ? "all clients"
        : `${clients.length} clients`

  const isNoobie = invoiceCount === undefined || invoiceCount === 0
  return (
    <Card className={isNoobie ? classes.createInvoicesCardNoobie : classes.createInvoicesCard}>
      <CardHeader title={title} subheader={subtitle} />
      <CardContent>
        <Gv>
          <span />
          <Gv spread className={classes.createInvoicesCardContent}>
            <Gh>
              {!selected && (
                <Typography>
                  {loading ? "Loading bookings..." : "Select a date range to continue."}
                </Typography>
              )}
              {selected && (
                <Typography>Invoices will be created for the following dates.</Typography>
              )}
            </Gh>
            <p />
            <Gh>
              <div
                className={
                  isNoobie
                    ? classes.dateRangePickerContainerNoobie
                    : classes.dateRangePickerContainer
                }
              >
                <Gv>
                  <Gh>
                    <DateRangePicker
                      openDirection={"down"}
                      anchorDirection={"right"}
                      initialVisibleMonth={initialVisibleMonth}
                      startDate={startDate}
                      keepOpenOnDateSelect
                      endDate={endDate}
                      // start date and end date "ids" are actually labels that help with accessibility
                      startDateId="start_date_of_invoices_to_include"
                      endDateId="end_date_of_invoices_to_include"
                      onDatesChange={({ startDate, endDate }) => {
                        setStartDate(normalizeToYearMonthDate(startDate, timeZone, "start"))
                        setEndDate(normalizeToYearMonthDate(endDate, timeZone, "end"))
                      }}
                      focusedInput={focusedInput}
                      onFocusChange={(focusedInput) => {
                        setFocusedInput(focusedInput)
                      }}
                      numberOfMonths={1}
                      isOutsideRange={() => false}
                      small
                      disabled={loading}
                    />
                  </Gh>
                  <Collapse in={focusedInput !== null && isNoobie}>
                    <div style={{ minHeight: "13em" }} />
                  </Collapse>
                </Gv>
              </div>
            </Gh>
            <p />
            {clientState && (
              <Gh>
                <div>
                  <Typography>Invoices will be created for {clientsText}.</Typography>
                </div>
              </Gh>
            )}
            {clientState && (
              <Collapse in={invoiceCount === undefined || !isNoobie}>
                <Gh>
                  <SelectClientView setClients={setClients} />
                </Gh>
              </Collapse>
            )}
            <Collapse in={invoiceCount === undefined || !isNoobie}>
              <Gh>
                <SelectBookingKindView
                  doIncludeCancellations={cancellationState.doIncludeCancellations}
                  setDoIncludeCancellations={cancellationState.setDoIncludeCancellations}
                />
              </Gh>
            </Collapse>{" "}
            {selected && (
              <Gh>
                <Typography>
                  {`There ${ifPlural(numBookings, "are", "is")} ${numBookings} check-in${ifPlural(
                    numBookings,
                    "s"
                  )}` +
                    (cancellationState.doIncludeCancellations
                      ? ` or cancellation${ifPlural(numBookings, "s")}`
                      : "") +
                    ` ${
                      clientState?.clients?.length ? "matching this filter" : "in this date range"
                    }.`}
                </Typography>
              </Gh>
            )}
            <p />
            <Gh>
              <ContainedTextButton onClick={onConfirm} disabled={loading}>
                {confirmButtonText}
              </ContainedTextButton>
            </Gh>
          </Gv>
        </Gv>
      </CardContent>
    </Card>
  )
}
