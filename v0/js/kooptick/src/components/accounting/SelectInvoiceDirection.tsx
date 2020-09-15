import React from 'react'
import {
  createStyles,
  FormControl,
  FormControlLabel,
  Grid,
  makeStyles,
  Radio,
  RadioGroup,
  Theme
} from '@material-ui/core'

const styles = (theme: Theme) =>
  createStyles({
    formControl: {}
  })

const useStyles = makeStyles(styles)

export const SelectInvoiceDirection: React.FunctionComponent<{
  current?: 'payout' | 'charge'
  onSelect?: (selection: 'payout' | 'charge') => void
}> = ({ current, onSelect }) => {
  const classes = useStyles()
  const [value, setValue] = React.useState(current || 'payout')

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedValue = (event.target as HTMLInputElement).value
    const newValue = selectedValue === 'payout' ? 'payout' : 'charge'
    if (onSelect) {
      onSelect(newValue)
    }
    setValue(newValue)
  }

  return (
    <FormControl className={classes.formControl}>
      <RadioGroup aria-label="gender" name="gender1" value={value} onChange={handleChange}>
        <Grid container direction={'row'}>
          <Grid item>
            <FormControlLabel value="payout" control={<Radio color={'primary'} />} label="Payout" />
          </Grid>
          <Grid item>
            <FormControlLabel value="charge" control={<Radio color={'primary'} />} label="Charge" />
          </Grid>
        </Grid>
      </RadioGroup>
    </FormControl>
  )
}
