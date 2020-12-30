import React from "react"
import Layout from "../../layout"
import { Grid, TextField } from "@material-ui/core"
import EntityView from "../../entity-view/entity-view"
import { KooptianRealties, useRealtyStream } from "../../../lib/data/realty-ops"
import { getRealties } from "../../../lib/ktg/ktg-realty"
import RealtyCompositeRenderMeta from "../../entity-render/realty-render"
import RealtyComposite from "../../../entity/realty-composite"
import { Autocomplete } from "@material-ui/lab"
import { useClientStream } from "../../../lib/data/client-ops"
import Client from "../../../entity/client"

import { makeStyles } from "@material-ui/core/styles"
import { Theme } from "@material-ui/core"
import { useCramped } from "../../../lib/screen"

const useStyles = makeStyles((theme: Theme) => ({
  clientSelectBox: {
    width: theme.spacing() * 40,
  },
  clientSelectBoxCramped: {
    width: theme.spacing() * 30,
  },
  clientSelectFont: {
    fontSize: theme.typography.body2.fontSize,
  },
  clientSelectFontCramped: {
    fontSize: theme.typography.caption.fontSize,
  },
}))

const ClientSelectBox: React.FunctionComponent<{ defaultValue?: Client }> = ({ defaultValue }) => {
  const { data } = useClientStream()
  const classes = useStyles()
  const cramped = useCramped()
  if (!data) {
    return <span />
  }
  const countByName = new Map<string, number>()
  data.clients.forEach((c) =>
    countByName.set(
      `${c.firstName} ${c.lastName}`,
      (countByName.get(`${c.firstName} ${c.lastName}`) || 0) + 1
    )
  )
  return (
    <Autocomplete
      className={cramped ? classes.clientSelectBoxCramped : classes.clientSelectBox}
      classes={{
        input: cramped ? classes.clientSelectFontCramped : classes.clientSelectFont,
        listbox: cramped ? classes.clientSelectFontCramped : classes.clientSelectFont,
      }}
      options={[...data.clients]}
      getOptionLabel={(c) => {
        if ((countByName.get(`${c.firstName} ${c.lastName}`) || 1) > 1) {
          return `${c.firstName} ${c.lastName} (${c.email})`
        } else {
          return `${c.firstName} ${c.lastName}`
        }
      }}
      disableClearable
      defaultValue={defaultValue}
      size={"small"}
      renderInput={(params) => (
        <TextField
          {...params}
          multiline
          placeholder={"Not Specified"}
          variant="standard"
          size={"small"}
        />
      )}
    />
  )
}

const RealtiesPage: React.FunctionComponent = () => {
  const meta = RealtyCompositeRenderMeta.builder()
    .withRender("client", (client) => {
      return <ClientSelectBox defaultValue={client} />
    })
    .build()
  return (
    <Layout restricted={true}>
      <Grid
        container
        direction={"column"}
        justify={"center"}
        alignContent={"center"}
        alignItems={"center"}
        spacing={1}
        className={"hello_me_a_class"}
      >
        <Grid item>
          <EntityView<RealtyComposite, KooptianRealties>
            useStream={useRealtyStream}
            getEntities={getRealties}
            fields={["name", "client"]}
            meta={meta}
            onRowClick={() => undefined}
          />
        </Grid>
      </Grid>
    </Layout>
  )
}

export default RealtiesPage
