import React, { useState } from "react"
import { Card, CardContent, CardHeader, IconButton, Theme, Typography } from "@material-ui/core"
import InvoiceComposite from "../../../../entity/invoice-composite"
import { useRouter } from "next/router"
import {
  KooptianInvoices,
  useInvoiceStream,
  useUpdateInvoice,
} from "../../../../lib/data/invoice-ops"
import { missing } from "../../../../entity/entity"
import InvoiceCompositeRenderMeta from "../../../entity-render/invoice-composite-render"
import Layout from "../../../layout"
import EntityViewSingle from "../../../entity-view/entity-view-single"
import { AddCircle, AddCircleOutline, KeyboardArrowUp } from "@material-ui/icons"
import { makeStyles } from "@material-ui/core/styles"
import Gv from "../../../grid/gv"
import Gh from "../../../grid/gh"
import Arrays from "../../../../lib/arrays"
import WithEntity from "../../../entity-view/with-entity"
import InvoiceSelectBookings from "./invoice-select-bookings"
import InvoiceViewBookings from "./invoice-view-bookings"
import InvoiceSelectActivities from "./invoice-select-activities"
import stylez from "../../../../styles/Common.module.css"
import { InvoiceViewActivities } from "./invoice-view-activities"

Arrays.extend()

const useStyles = makeStyles((theme: Theme) => ({
  roomForDateSelection: {
    minHeight: theme.spacing() * 10,
  },
  noHeight: {},
}))

const InvoicePage: React.FunctionComponent = () => {
  const classes = useStyles()
  const router = useRouter()
  const { id } = router.query
  const getInvoice = (data: KooptianInvoices) =>
    data?.invoices.find((i) => i.id === id) || missing(InvoiceCompositeRenderMeta)
  const [showSelectBookings, setShowSelectBookings] = useState(false)
  const [showSelectActivities, setShowSelectActivities] = useState(false)
  const updateInvoice = useUpdateInvoice()
  return (
    <Layout restricted={true}>
      <Card>
        <CardHeader subheader={"Editing Invoice"} />
        <CardContent>
          <Gv>
            <EntityViewSingle<InvoiceComposite, KooptianInvoices>
              useStream={useInvoiceStream}
              getEntity={getInvoice}
              fields={["name", "client"]}
              focus={"name"}
              meta={InvoiceCompositeRenderMeta}
              update={async (prev, next) => {
                await updateInvoice(prev, next)
              }}
              embed
            />
            <Gh left>
              <Typography variant={"h5"}>Bookings</Typography>
              <IconButton
                color={"secondary"}
                onClick={() => setShowSelectBookings(!showSelectBookings)}
              >
                {showSelectBookings ? <KeyboardArrowUp /> : <AddCircleOutline />}
              </IconButton>
            </Gh>
            <InvoiceSelectBookings
              invoiceId={`${id}`}
              show={showSelectBookings}
              onSave={() => setShowSelectBookings(false)}
              onCancel={() => setShowSelectBookings(false)}
            />
            <WithEntity
              meta={InvoiceCompositeRenderMeta}
              useStream={useInvoiceStream}
              getEntity={getInvoice}
              component={InvoiceViewBookings}
            />
            <div />
            <Gh left>
              <Typography variant={"h5"}>Activities</Typography>
              <IconButton
                color={showSelectActivities ? "primary" : "secondary"}
                onClick={() => setShowSelectActivities(!showSelectActivities)}
              >
                {showSelectActivities ? <KeyboardArrowUp /> : <AddCircleOutline />}
              </IconButton>
            </Gh>
            <InvoiceSelectActivities invoiceId={`${id}`} show={showSelectActivities} />
            <WithEntity
              meta={InvoiceCompositeRenderMeta}
              useStream={useInvoiceStream}
              getEntity={getInvoice}
              component={InvoiceViewActivities}
              componentProps={{}}
            />
          </Gv>
        </CardContent>
      </Card>
      <div
        className={
          showSelectActivities || showSelectBookings ? classes.roomForDateSelection : stylez.zero
        }
      />
    </Layout>
  )
}
export default InvoicePage
