import React, { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import { navigate } from '@reach/router'
import { Container, Grid, makeStyles, Theme } from '@material-ui/core'
import { Routable } from '../lib/routable'
import MaterialTable from 'material-table'
import { RealtyContext } from '../context/RealtyContext'
import { Realty } from '../services/realtor'

const styles = (theme: Theme) => ({
  dashboardContainer: {}
})

const useStyles = makeStyles(styles)

export const Dashboard: React.FunctionComponent<{
  title?: string
  create?: boolean
} & Routable> = ({ title, create }) => {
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
          <MaterialTable<Realty>
            columns={[
              { title: 'Address', field: 'address', defaultSort: 'asc' },
              { title: 'Description', field: 'name' }
            ]}
            data={realtyState.realties.map(r => r)}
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
                tooltip: create ? 'Create Invoice' : 'Invoices',
                onClick: async (event, rowData) => {
                  if (!(rowData instanceof Array)) {
                    if (create) {
                      await navigate(`/app/realty/${rowData.id}/invoice/create/`)
                    } else {
                      await navigate(`/app/realty/${rowData.id}/invoice/`)
                    }
                  }
                }
              }
            ]}
            title={title || 'Your Properties'}
          />
        </Grid>
      </Container>
    </div>
  )
}
