import React, { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import { navigate } from '@reach/router'
import { Container, Grid, makeStyles, Theme } from '@material-ui/core'
import { Routable } from '../lib/routable'
import MaterialTable from 'material-table'
import { RealtyContext } from '../context/RealtyContext'

const styles = (theme: Theme) => ({
  dashboardContainer: {}
})

const useStyles = makeStyles(styles)

type RealtyRow = {
  address: string
  name: string
}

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
          <MaterialTable<RealtyRow>
            columns={[
              { title: 'Address', field: 'address' },
              { title: 'Description', field: 'name' }
            ]}
            data={realtyState.realties.map(realty => ({
              address: realty.address,
              name: realty.name
            }))}
            options={{
              actionsColumnIndex: 2,
              pageSize: Math.min(realtyState.realties.length, 20),
              pageSizeOptions:
                realtyState.realties.length < 20
                  ? [20]
                  : [20, Math.min(realtyState.realties.length, 100)]
            }}
            actions={[
              {
                icon: 'description',
                tooltip: 'Invoices',
                onClick: (event, rowData) => {
                  if (!(rowData instanceof Array)) {
                    window.alert(
                      `You selected "${rowData.address}." Invoicing isn't available yet.`
                    )
                  }
                }
              }
            ]}
            title="Your Properties"
          />
        </Grid>
      </Container>
    </div>
  )
}
