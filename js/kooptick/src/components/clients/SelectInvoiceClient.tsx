import {
  Button,
  Card,
  Container,
  Fade,
  FormHelperText,
  Grid,
  makeStyles,
  TextField,
  TextFieldProps,
  Theme,
  Typography
} from '@material-ui/core'
import React, { useContext, useEffect, useRef, useState } from 'react'
import { ServicesContext } from '../../context/ServiceContext'
import { AuthContext } from '../../context/AuthContext'
import { Realty } from '../../services/realtor'
import { BOILERPLATE_ERROR_MESSAGE } from '../../lib/words'
import { useWindowDimensions } from '../../lib/browser'
import { RealtyContext } from '../../context/RealtyContext'
import { InvoiceClient } from '../../entity/accounting/InvoiceClient'
import Autocomplete from '@material-ui/lab/Autocomplete'
import { AccountingContext } from '../../context/AccountingContext'
import { toNormalClient } from '../../services/accountant'
import { RisingCard } from '../RisingCard'

const styles = (theme: Theme) => ({
  invoiceClientContainer: {},
  invoiceClientContent: {
    padding: theme.spacing() * 2,
    paddingBottom: theme.spacing() * 3
  },
  invoiceClientContentContent: {
    height: theme.spacing() * 35
  },
  textFieldVanilla: {
    width: theme.spacing() * 30
  },
  textFieldWide: {
    width: theme.spacing() * 40
  },
  saveButton: {},
  clientComboBox: {
    width: theme.spacing(27)
  }
})

const useStyles = makeStyles(styles)

const ClientComboBox: React.FunctionComponent<{
  clients: InvoiceClient[]
  onSelect: (client: InvoiceClient | null) => void
}> = ({ clients, onSelect, ...theRest }) => {
  const classes = useStyles()
  const inputRef = useRef()
  useEffect(() => {
    const current: any = inputRef.current
    if (current) {
      current.style = 'font-size: 0.875rem;'
    }
  })

  return (
    <Autocomplete<InvoiceClient>
      size={'small'}
      options={clients}
      getOptionLabel={client => `${client.firstName} ${client.lastName}`}
      renderInput={params => {
        return (
          <TextField
            size={'small'}
            inputRef={inputRef}
            inputProps={{ style: { fontSize: '0.875rem' } }}
            {...params}
          />
        )
      }}
      defaultValue={(clients.length && clients[0]) || undefined}
      onChange={async (_: any, newClient: InvoiceClient | null) => {
        onSelect(newClient)
      }}
      className={classes.clientComboBox}
      {...theRest}
    />
  )
}

export const SelectInvoiceClient: React.FunctionComponent<{
  default?: boolean
  path?: string
  realty: Realty
}> = ({ realty }) => {
  const classes = useStyles()
  const { accountant } = useContext(ServicesContext)
  const { userInfo } = useContext(AuthContext)
  const { realties, realtiesLoaded } = useContext(RealtyContext)
  const { invoiceClients, invoiceClientsLoaded } = useContext(AccountingContext)
  const [selectedClient, setSelectedClient] = useState<InvoiceClient | null>()
  const [saveUnderway, setSaveUnderway] = useState(false)
  const [helperText, setHelperText] = useState('')
  const [isHelperTextError, setHelperTextError] = useState(false)

  if (!userInfo) {
    return <span />
  }

  if (!realtiesLoaded || !invoiceClientsLoaded) {
    return (
      <Container maxWidth="sm" className={classes.invoiceClientContainer}>
        <RisingCard className={classes.invoiceClientContent}>
          <Typography variant={'h6'}>Preparing invoice details...</Typography>
        </RisingCard>
      </Container>
    )
  }

  return (
    <Container maxWidth="xs" className={classes.invoiceClientContainer}>
      <Card elevation={0} className={classes.invoiceClientContent}>
        <Grid
          container
          className={classes.invoiceClientContentContent}
          direction={'column'}
          justify={'center'}
          alignItems="center"
          spacing={2}
        >
          <Grid item>
            <Grid container direction="column" justify="center" alignItems="flex-start" spacing={1}>
              <Grid item>
                <ClientComboBox
                  clients={invoiceClients.map(toNormalClient)}
                  onSelect={item => setSelectedClient(item)}
                />
              </Grid>
            </Grid>
          </Grid>
          <Fade in={!!helperText}>
            <Grid item>
              <FormHelperText error={isHelperTextError}>{`${helperText}`}</FormHelperText>
            </Grid>
          </Fade>
          <Grid item>
            <Button
              className={classes.saveButton}
              color={'secondary'}
              variant={'contained'}
              disabled={saveUnderway}
              onClick={async () => {
                if (!selectedClient) {
                  setHelperText('Select a client.')
                  setHelperTextError(true)
                  return
                }
                setSaveUnderway(true)
                const realtiesForClient = realties.filter(r => {
                  return selectedClient.id === r.client?.id || r.id === realty.id
                })
                const result = await accountant.updateInvoiceClient(
                  selectedClient,
                  realtiesForClient
                )
                result.ifFailure(error => {
                  console.log(
                    'error selecting client',
                    selectedClient,
                    'for realty',
                    realty,
                    '-',
                    error
                  )
                  setHelperText(BOILERPLATE_ERROR_MESSAGE)
                  setHelperTextError(true)
                  setSaveUnderway(false)
                })
              }}
            >
              Save
            </Button>
          </Grid>
        </Grid>
      </Card>
    </Container>
  )
}
