import React, { ReactElement } from "react"
import { BasicColumn, BasicTable } from "../basic-table/basic-table"
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Grid,
  IconButton,
  TextField,
  Typography,
} from "@material-ui/core"
import { makeStyles } from "@material-ui/core/styles"
import { getCreateRoute, useViewEntity } from "../../lib/route/route"
import {
  Entity,
  EntityField,
  EntityMeta,
  EntityWords,
  isEntity,
  isMissing,
  MissingEntity,
} from "../../entity/entity"
import WhenReady from "../when-ready"
import { KtgStream } from "../../lib/ktg/ktg"
import { toSentenceCase } from "../../lib/text/text"
import { KtLink } from "../kt-link"
import Wrap from "../wrap"
import { useRouter } from "next/router"
import { Edit } from "@material-ui/icons"
import EntityFieldView from "./entity-field-view"
import { be } from "../../lib/nulls"

const useStyles = makeStyles(() => ({
  entityViewSingle: {
    width: "80vw",
    height: "100%",
    textAlign: "left",
  },
  entityViewSingleEmbedded: {
    textAlign: "left",
  },
}))

type MapToEntity<T extends Entity<T>, D> = (data: D) => Entity<T> | MissingEntity<T>

export default function EntityViewSingle<T extends Entity<T>, Data, P extends Entity<P> = T>({
  useStream,
  getEntity,
  getParent,
  fields,
  meta,
  embed,
  untitled,
}: {
  useStream: () => KtgStream<Data>
  getParent?: MapToEntity<P, Data>
  getEntity: MapToEntity<T, Data>
  fields: ReadonlyArray<EntityField<T>>
  meta: EntityMeta<T>
  embed?: boolean
  untitled?: boolean
}): ReactElement {
  const { data, loading } = useStream()

  const parent = data && getParent && getParent(data)
  const entity = data && isEntity(getEntity(data))

  return (
    <Grid
      container
      direction={"column"}
      justify={"center"}
      alignContent={"center"}
      alignItems={"center"}
      spacing={1}
    >
      <Grid item>
        <WhenReady loading={loading}>
          <Wrap
            when={!embed}
            wrapper={({ children }) => (
              <Card>
                <CardContent>{children}</CardContent>
              </Card>
            )}
          >
            <Grid
              container
              direction={"column"}
              justify={"center"}
              alignContent={"center"}
              alignItems={"center"}
            >
              <Grid item>
                <Grid container direction={"row"} alignContent={"center"} alignItems={"center"}>
                  <Grid item>
                    {entity && (
                      <EntityFieldView<T, "name">
                        entity={entity}
                        field={"name"}
                        onUpdate={console.log}
                      />
                    )}
                  </Grid>
                </Grid>
              </Grid>
              <Grid item>
                <div style={{ width: "50vw" }}>hi</div>
              </Grid>
            </Grid>
          </Wrap>
        </WhenReady>
      </Grid>
    </Grid>
  )
}
