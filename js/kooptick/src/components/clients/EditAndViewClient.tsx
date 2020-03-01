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
import React, { useContext, useState } from 'react'
import { ServicesContext } from '../../context/ServiceContext'
import { Realty } from '../../services/realtor'
import { BOILERPLATE_ERROR_MESSAGE } from '../../lib/words'
import { AccountingContext } from '../../context/AccountingContext'
import { RisingCard } from '../RisingCard'
import { toNormalClient } from '../../services/accountant'
import { InvoiceClient } from '../../entity/accounting/InvoiceClient'
import { RealtyContext } from '../../context/RealtyContext'
import {
  DEFAULT_FEE_PERCENTAGE,
  ManagementFeeFormula
} from '../../entity/preference/ManagementFeeFormula'

const styles = (theme: Theme) => ({
  invoiceClientContainer: {},
  invoiceClientContent: {
    padding: theme.spacing() * 2,
    paddingBottom: theme.spacing() * 3
  },
  textFieldVanilla: {
    width: theme.spacing() * 40
  },
  textFieldWide: {
    width: theme.spacing() * 40
  },
  saveButton: {}
})

const useStyles = makeStyles(styles)

const TextFieldWithState: React.FunctionComponent<{
  label: string
  value: string
  setter: React.Dispatch<React.SetStateAction<string>>
  validate?: (v: string) => boolean
} & TextFieldProps> = props => {
  const { setter, validate, ...standardTextFieldProps } = props
  return (
    <TextField
      {...standardTextFieldProps}
      onChange={event => {
        const {
          target: { value }
        } = event
        if (validate && !validate(value)) {
          return
        }
        setter(value)
      }}
    />
  )
}

const CLIENT_FIELDS = new Set([
  'address',
  'email',
  'first_name',
  'last_name',
  'phone_number',
  'user_id'
])

const getFeePctAsString = (client: InvoiceClient) => {
  if (!client.managementFeeFormula) {
    return undefined
  }
  return String(client.managementFeeFormula.percentage)
}

const EditAndViewClientImpl: React.FunctionComponent<{
  client: InvoiceClient
  realties: ReadonlyArray<Realty>
  title?: string
}> = ({ client, realties, title }) => {
  const { accountant } = useContext(ServicesContext)
  const classes = useStyles()
  const [firstName, setFirstName] = useState(client.firstName)
  const [lastName, setLastName] = useState(client.lastName)
  const [email, setEmail] = useState(client.email)
  const [address, setAddress] = useState(client.address)
  const [phoneNumber, setPhoneNumber] = useState(client.phoneNumber)
  const [managementFeePercentage, setManagementFeePercentage] = useState(getFeePctAsString(client))
  const [saveUnderway, setSaveUnderway] = useState(false)
  const [helperText, setHelperText] = useState('')
  const [isHelperTextError, setHelperTextError] = useState(false)

  return (
    <Container maxWidth="xs" className={classes.invoiceClientContainer}>
      <Card elevation={0} className={classes.invoiceClientContent}>
        <Grid container direction="column" justify="center" alignItems="flex-start" spacing={2}>
          <Grid item>
            <Typography variant={'h5'}>{title || 'Client Details'}</Typography>
          </Grid>
        </Grid>
        <Grid container direction={'column'} justify={'center'} alignItems="center" spacing={2}>
          <Grid item>
            <Grid container direction="column" justify="center" alignItems="flex-start" spacing={1}>
              <Grid item>
                <TextFieldWithState
                  className={classes.textFieldVanilla}
                  label={'First name'}
                  value={firstName}
                  setter={setFirstName}
                  placeholder={'Jane'}
                  required
                  validate={s => s.length <= 30}
                />
              </Grid>
              <Grid item>
                <TextFieldWithState
                  className={classes.textFieldVanilla}
                  label={'Last name'}
                  value={lastName}
                  setter={setLastName}
                  placeholder={'Doe'}
                  required
                  validate={s => s.length <= 150}
                />
              </Grid>
              <Grid item>
                <TextFieldWithState
                  className={classes.textFieldWide}
                  label={'Management Fee (%)'}
                  value={managementFeePercentage || ''}
                  setter={setManagementFeePercentage}
                  validate={(s: any) => !isNaN(s)}
                />
              </Grid>
              <Grid item>
                <TextFieldWithState
                  className={classes.textFieldVanilla}
                  label={'Email'}
                  value={email}
                  setter={setEmail}
                />
              </Grid>
              <Grid item>
                <TextFieldWithState
                  className={classes.textFieldVanilla}
                  label={'Phone number'}
                  value={phoneNumber}
                  setter={setPhoneNumber}
                  validate={s => s.length <= 30}
                />
              </Grid>
              <Grid item>
                <TextFieldWithState
                  className={classes.textFieldWide}
                  label={'Address'}
                  value={address}
                  setter={setAddress}
                  multiline={true}
                  validate={s => s.length <= 512}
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
                if (!firstName.trim() || !lastName.trim()) {
                  setHelperText('Please enter both a first name and last name.')
                  setHelperTextError(true)
                  return
                }
                setSaveUnderway(true)
                setHelperText('')
                setHelperTextError(false)
                const percentage =
                  managementFeePercentage !== undefined
                    ? Number(managementFeePercentage)
                    : DEFAULT_FEE_PERCENTAGE
                const userId = client.userId
                let managementFeeFormula: ManagementFeeFormula | undefined
                if (managementFeePercentage !== undefined) {
                  if (!client.managementFeeFormula) {
                    const toCreate = {
                      userId: userId,
                      percentage
                    }
                    const step = await accountant.createManagementFeeFormula(toCreate)
                    step.ifFailure(error =>
                      console.log(
                        'failed to create management fee formula',
                        toCreate,
                        'due to error:',
                        error
                      )
                    )
                    managementFeeFormula = step.orElseThrow()
                  } else {
                    if (client.managementFeeFormula.percentage === percentage) {
                      managementFeeFormula = client.managementFeeFormula
                    } else {
                      const toUpdate = {
                        id: client.managementFeeFormula.id,
                        userId: userId,
                        percentage
                      }
                      const step = await accountant.updateManagementFeeFormula(toUpdate)
                      step.ifFailure(error =>
                        console.log(
                          'failed to update management fee formula',
                          toUpdate,
                          'due to error:',
                          error
                        )
                      )
                      managementFeeFormula = step.orElseThrow()
                    }
                  }
                }
                /* eslint-disable @typescript-eslint/camelcase */
                const invoiceClientMaybe = await accountant.updateInvoiceClient(
                  {
                    id: client.id,
                    firstName,
                    lastName,
                    email,
                    phoneNumber,
                    address,
                    userId,
                    managementFeeFormula
                  },
                  realties
                )
                invoiceClientMaybe
                  .ifFailure(error => {
                    if (error.status && error.status >= 500) {
                      console.error('error attempting to create an invoice:', error)
                    }
                    let news: string | undefined
                    if (error.status === 400 && error.json) {
                      for (const [key, value] of Object.entries(error.json)) {
                        if (!value || !key || !Array.isArray(value)) {
                          continue
                        }
                        if (!CLIENT_FIELDS.has(key)) {
                          continue
                        }
                        news = `To continue, ${`${value[0]}`.toLowerCase()}`
                        break
                      }
                    }
                    setHelperText(news || BOILERPLATE_ERROR_MESSAGE)
                    setHelperTextError(true)
                  })
                  .ifOk(() => {
                    setHelperText('Changes saved.')
                    setHelperTextError(false)
                  })
                setSaveUnderway(false)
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

export const EditAndViewClient: React.FunctionComponent<{
  default?: boolean
  path?: string
  clientId?: string // has to be a ? because we use reach router to pass in this prop
  nonPathClientId?: string // fall back to this if no invoiceId is provided by reach router
  title?: string
}> = ({ title, clientId: clientIdFromPath, nonPathClientId }) => {
  const classes = useStyles()
  const { realties: realtiesAll, realtiesLoaded } = useContext(RealtyContext)
  const { invoiceClients, invoiceClientsLoaded } = useContext(AccountingContext)

  const clientId = clientIdFromPath || nonPathClientId
  const everythingLoaded = invoiceClientsLoaded && realtiesLoaded
  const client = everythingLoaded && invoiceClients.find(client => client.id === clientId)
  console.log('displaying client', client)
  const realties = (everythingLoaded && realtiesAll.filter(r => r.client?.id === clientId)) || []
  if (!everythingLoaded || !client) {
    return (
      <Container maxWidth="sm" className={classes.invoiceClientContainer}>
        <RisingCard className={classes.invoiceClientContent}>
          {!everythingLoaded && <Typography>Loading client details...</Typography>}
          {everythingLoaded && <Typography>There is no such client.</Typography>}
        </RisingCard>
      </Container>
    )
  }

  return <EditAndViewClientImpl client={toNormalClient(client)} realties={realties} title={title} />
}
