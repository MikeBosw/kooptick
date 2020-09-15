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
import { AuthContext } from '../../context/AuthContext'
import { Realty } from '../../services/realtor'
import { BOILERPLATE_ERROR_MESSAGE } from '../../lib/words'
import { useWindowDimensions } from '../../lib/browser'
import { createOrUpdateFee } from './CreateEditCommon'
import { navigate } from '@reach/router'

const styles = (theme: Theme) => ({
  invoiceClientContainer: {
    padding: theme.spacing() * 2
  },
  invoiceClientContainerEmbedded: {
    padding: 0
  },
  title: {
    padding: theme.spacing() * 2
  },
  invoiceClientContent: {
    paddingBottom: theme.spacing() * 3
  },
  textFieldVanilla: {
    width: theme.spacing() * 28
  },
  textFieldWide: {
    width: theme.spacing() * 40
  },
  saveButton: {},
  helperText: {
    marginBottom: theme.spacing() * 1.5
  }
})

const useStyles = makeStyles(styles)

const TextFieldWithState: React.FunctionComponent<{
  label: string
  value: string
  setter: React.Dispatch<React.SetStateAction<string>>
  validate?: (v: string) => boolean
} & TextFieldProps> = props => {
  const { setter, validate, ...standardTextFieldProps } = props
  const { size } = useWindowDimensions()
  return (
    <TextField
      size={size === 'sm' ? 'small' : 'medium'}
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

export const CreateInvoiceClient: React.FunctionComponent<{
  default?: boolean
  path?: string
  realty?: Realty
  title?: string
  noTitle?: boolean
  embedded?: boolean
  className?: string
}> = ({ realty, title, noTitle, className, embedded }) => {
  const classes = useStyles()
  const { size } = useWindowDimensions()
  const { accountant } = useContext(ServicesContext)
  const { userInfo } = useContext(AuthContext)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [managementFeePercentage, setManagementFeePercentage] = useState<string | undefined>()
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [saveUnderway, setSaveUnderway] = useState(false)
  const [helperText, setHelperText] = useState('')
  const [isHelperTextError, setHelperTextError] = useState(false)

  if (!userInfo) {
    return <span />
  }
  const textFieldClass = size === 'sm' ? classes.textFieldVanilla : classes.textFieldWide

  return (
    <div className={className}>
      <Container
        maxWidth="xs"
        className={
          embedded ? classes.invoiceClientContainerEmbedded : classes.invoiceClientContainer
        }
      >
        <Card elevation={0} className={classes.invoiceClientContent}>
          {!noTitle && (
            <Grid container direction="column" justify="center" alignItems="flex-start" spacing={2}>
              <Grid item>
                <div className={classes.title}>
                  <Typography variant={'h5'}>{title || 'New Client'}</Typography>
                </div>
              </Grid>
            </Grid>
          )}
          <Grid container direction={'column'} justify={'center'} alignItems="center" spacing={0}>
            <Grid item>
              <Grid
                container
                direction={'column'}
                justify={'center'}
                alignItems={'center'}
                spacing={2}
              >
                <Grid item>
                  <Grid
                    container
                    direction="column"
                    justify="center"
                    alignItems="flex-start"
                    spacing={1}
                  >
                    <Grid item>
                      <TextFieldWithState
                        className={textFieldClass}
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
                        className={textFieldClass}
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
                        className={textFieldClass}
                        label={'Management Fee (%)'}
                        value={managementFeePercentage || ''}
                        setter={setManagementFeePercentage}
                        validate={(s: any) => !isNaN(s)}
                      />
                    </Grid>
                    <Grid item>
                      <TextFieldWithState
                        className={textFieldClass}
                        label={'Email'}
                        value={email}
                        setter={setEmail}
                      />
                    </Grid>
                    <Grid item>
                      <TextFieldWithState
                        className={textFieldClass}
                        label={'Phone number'}
                        value={phoneNumber}
                        setter={setPhoneNumber}
                        validate={s => s.length <= 30}
                      />
                    </Grid>
                    <Grid item>
                      <TextFieldWithState
                        className={textFieldClass}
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
                    <FormHelperText className={classes.helperText} error={isHelperTextError}>
                      {`${helperText}`}
                    </FormHelperText>
                  </Grid>
                </Fade>
              </Grid>
            </Grid>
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
                  /* eslint-disable @typescript-eslint/camelcase */
                  const managementFeeFormula = await createOrUpdateFee(
                    accountant,
                    userInfo.id,
                    managementFeePercentage
                  )
                  const invoiceClientMaybe = await accountant.createInvoiceClient({
                    address,
                    email,
                    first_name: firstName,
                    last_name: lastName,
                    phone_number: phoneNumber,
                    user_id: userInfo.id,
                    realties: realty ? [realty] : [],
                    management_fee_formula: managementFeeFormula?.id,
                    invoice_direction: 'payout'
                  })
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
                      setSaveUnderway(false)
                      setHelperText(news || BOILERPLATE_ERROR_MESSAGE)
                      setHelperTextError(true)
                    })
                    .ifOk(() => {
                      if (embedded) {
                        setHelperText('Setting up invoice...')
                        setHelperTextError(false)
                      } else {
                        navigate('/app/client')
                      }
                    })
                }}
              >
                Save
              </Button>
            </Grid>
          </Grid>
        </Card>
      </Container>
    </div>
  )
}
