import { Container, Grid, makeStyles, Theme, Typography, withStyles } from '@material-ui/core'
import React, { useContext } from 'react'
import { RisingCard } from '../RisingCard'
import { Realty } from '../../services/realtor'
import ArrowForwardIcon from '@material-ui/icons/ArrowForward'
import { Link } from 'gatsby'
import { BasicColumn, BasicTable } from '../BasicTable'
import { useWindowDimensions } from '../../lib/browser'
import { RealtyContext } from '../../context/RealtyContext'
import Tooltip from '@material-ui/core/Tooltip'

const styles = (theme: Theme) => ({
  realtiesListContainer: {},
  realtiesListContent: {
    padding: theme.spacing() * 2.5
  },
  headerContainer: {
    marginBottom: theme.spacing() * 2
  },
  addButton: {}
})

const useStyles = makeStyles(styles)

const ListRealtiesRaw: React.FunctionComponent<{
  default?: boolean
  path?: string
  create?: boolean
  title?: string
  subtitle?: string
}> = ({ create, title, subtitle }) => {
  const classes = useStyles()
  const { size } = useWindowDimensions()
  const { realties, realtiesLoaded } = useContext(RealtyContext)
  if (!realtiesLoaded) {
    return (
      <Container maxWidth="sm" className={classes.realtiesListContainer}>
        <RisingCard className={classes.realtiesListContent}>Loading invoice details...</RisingCard>
      </Container>
    )
  }

  type RealtyRow = { id: string; name: string; client: string; address: string; realty: Realty }

  const toInvoiceViewLink: (realty: RealtyRow) => JSX.Element = (realty: RealtyRow) => {
    return (
      <Tooltip title={create ? 'Create Invoice' : 'Invoices'}>
        <Link to={`/app/realty/${realty.id}/invoice/${create ? 'create/' : ''}`}>
          <ArrowForwardIcon />
        </Link>
      </Tooltip>
    )
  }

  const rowsWithoutClient: BasicColumn<RealtyRow>[] = [
    { field: 'address', label: 'Address' },
    { field: 'name', label: 'Name' },
    { field: 'realty', label: '', render: toInvoiceViewLink, disableSorting: true }
  ]
  const rowsWithClient: BasicColumn<RealtyRow>[] = [
    { field: 'address', label: 'Address' },
    { field: 'name', label: 'Name' },
    { field: 'client', label: 'Client' },
    { field: 'realty', label: '', render: toInvoiceViewLink, disableSorting: true }
  ]
  return (
    <Container maxWidth={size === 'sm' ? 'sm' : 'md'} className={classes.realtiesListContainer}>
      <RisingCard className={classes.realtiesListContent}>
        <Grid
          className={classes.headerContainer}
          container
          direction={'row'}
          justify={'space-between'}
          alignItems={'center'}
        >
          <Grid item>
            <Grid container direction={'column'} justify={'center'} alignItems={'flex-start'}>
              <Typography variant={'h4'}>{title || 'Properties'}</Typography>
              {subtitle && <Typography variant={'h6'}>{subtitle}</Typography>}
            </Grid>
          </Grid>
        </Grid>

        <BasicTable<RealtyRow>
          dense={size === 'sm'}
          columnToSortBy={'address'}
          columns={size === 'sm' ? rowsWithoutClient : rowsWithClient}
          rows={realties.map(realty => {
            const { id, name, address } = realty
            const client = realty.client
              ? `${realty.client.firstName} ${realty.client.lastName}`
              : ''
            return { id, name, client, address, realty }
          })}
        />
      </RisingCard>
    </Container>
  )
}

export const ListRealties = withStyles(styles)(ListRealtiesRaw)
