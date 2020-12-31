import React from "react"
import Layout from "../../layout"
import { Grid, TextField, Theme } from "@material-ui/core"
import EntityView from "../../entity-view/entity-view"
import { KooptianRealties, useRealtyStream } from "../../../lib/data/realty-ops"
import { getRealties } from "../../../lib/ktg/ktg-realty"
import RealtyCompositeRenderMeta from "../../entity-render/realty-render"
import RealtyComposite from "../../../entity/realty-composite"
import { Autocomplete } from "@material-ui/lab"
import { useClientStream } from "../../../lib/data/client-ops"
import Client from "../../../entity/client"

import { makeStyles } from "@material-ui/core/styles"
import { useCramped } from "../../../lib/screen"
import { be } from "../../../lib/nulls"
import RealtiesView from "../../realties/realties-view"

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

const ClientSelectBox: React.FunctionComponent<{
  realty: RealtyComposite
  clients: readonly Client[]
  renderingById: ReadonlyMap<string, string>
}> = ({ realty, clients, renderingById }) => {
  const classes = useStyles()
  const cramped = useCramped()

  return (
    <Autocomplete
      className={cramped ? classes.clientSelectBoxCramped : classes.clientSelectBox}
      classes={{
        input: cramped ? classes.clientSelectFontCramped : classes.clientSelectFont,
        listbox: cramped ? classes.clientSelectFontCramped : classes.clientSelectFont,
      }}
      options={[...clients]}
      getOptionLabel={(c) => be(renderingById.get(c.id))}
      disableClearable
      defaultValue={realty.client}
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
          <RealtiesView onlyFillInBlanks={true} showUnowned={false} />
        </Grid>
      </Grid>
    </Layout>
  )
}

export default RealtiesPage
