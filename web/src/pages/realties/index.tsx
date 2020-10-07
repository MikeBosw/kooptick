import Layout from "../../component/layout"
import React, { useEffect, useState } from "react"
import { KooptianData, useClientStream } from "../../lib/data/data-ops"
import WhenReady from "../../component/when-ready"
import { numbered } from "../../lib/text/text"
import { Card, CardContent, CardHeader, Grid } from "@material-ui/core"
import { ColDef, DataGrid, ValueGetterParams } from "@material-ui/data-grid"
import { makeStyles } from "@material-ui/core/styles"
import Realty from "../../entity/realty"
import { BasicColumn, BasicTable } from "../../component/basic-table"
import { useRouter } from "next/router"

const useStyles = makeStyles((theme) => ({
  realtyTable: {
    width: "80vw",
    height: "75vh",
    textAlign: "left",
  },
}))

const RealtyTable: React.FunctionComponent<{ data: KooptianData }> = ({ data }) => {
  const classes = useStyles()
  const router = useRouter()
  const [selection, setSelection] = useState("")

  useEffect(() => {
    if (!selection) {
      return
    }
    router.push(`/realties/${selection}`).then()
  }, [selection])

  const columns: BasicColumn<Realty & { bookings: number }>[] = [
    { field: "id", label: "ID", hidden: true },
    { field: "name", label: "Name" },
    { field: "bookings", label: "Bookings", kind: "numeric" },
  ]
  const rows: Array<Realty & { bookings: number }> = data.realties.map((r) => ({
    ...r.realty,
    bookings: r.bookings.length,
  }))

  return (
    <div className={classes.realtyTable}>
      <Card>
        <CardContent>
          <BasicTable
            title={"You are viewing all properties."}
            rows={rows}
            columns={columns}
            maxTableContainerHeight={"50vh"}
            onRowClick={(row) => setSelection(selection || row.id)}
          />
        </CardContent>
      </Card>
    </div>
  )
}

const RealtiesPage: React.FunctionComponent = () => {
  const { data, error, loading } = useClientStream()
  return (
    <Layout restricted={true} stretch={!loading}>
      <WhenReady loading={loading} error={error} text={"Loading properties..."}>
        <Grid
          container
          direction={"column"}
          justify={"center"}
          alignContent={"center"}
          alignItems={"center"}
          spacing={1}
        >
          <Grid item>{!!data && <RealtyTable data={data} />}</Grid>
        </Grid>
      </WhenReady>
    </Layout>
  )
}

export default RealtiesPage
