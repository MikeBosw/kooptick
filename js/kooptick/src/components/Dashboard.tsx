import React, { forwardRef, useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import { navigate } from '@reach/router'
import { Container, Grid, makeStyles, Theme } from '@material-ui/core'
import { Routable } from '../lib/routable'

import AddBox from '@material-ui/icons/AddBox'
import ArrowUpward from '@material-ui/icons/ArrowUpward'
import Check from '@material-ui/icons/Check'
import ChevronLeft from '@material-ui/icons/ChevronLeft'
import ChevronRight from '@material-ui/icons/ChevronRight'
import Clear from '@material-ui/icons/Clear'
import DeleteOutline from '@material-ui/icons/DeleteOutline'
import Edit from '@material-ui/icons/Edit'
import FilterList from '@material-ui/icons/FilterList'
import FirstPage from '@material-ui/icons/FirstPage'
import LastPage from '@material-ui/icons/LastPage'
import Remove from '@material-ui/icons/Remove'
import SaveAlt from '@material-ui/icons/SaveAlt'
import Search from '@material-ui/icons/Search'
import ViewColumn from '@material-ui/icons/ViewColumn'
import MaterialTable from 'material-table'
import { RealtyContext } from '../context/RealtyContext'

const styles = (theme: Theme) => ({
  dashboardContainer: {}
})

const useStyles = makeStyles(styles)

export const Dashboard: React.FunctionComponent<Routable> = () => {
  const authState = useContext(AuthContext)
  const realtyState = useContext(RealtyContext)
  const classes = useStyles()

  if (!authState.userInfo) {
    navigate('/app/signin').then()
    return <span />
  }

  return (
    <div>
      <Container className={classes.dashboardContainer}>
        <Grid container direction="column" justify="center" alignItems="center">
          <MaterialTable
            columns={[
              { title: 'Name', field: 'name' },
              { title: 'Address', field: 'address' }
            ]}
            data={realtyState.realties.map(realty => ({
              address: realty.address,
              name: realty.name
            }))}
            title="Your Properties"
          />
        </Grid>
      </Container>
    </div>
  )
}
