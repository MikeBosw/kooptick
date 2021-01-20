import { Realty as RealtyKtg } from "../../../generated/graphql"
import Realty, { RealtyMeta } from "../../../entity/realty"
import { ifExists } from "../../nulls"

export const realtyFromKtg = (
  r: Pick<RealtyKtg, "id" | "address" | "name" | "time_zone_id" | "archived" | "cleaningFeeCents">
): Realty => ({
  ...r,
  customCleaningFeeCents: undefined,
  vendorCleaningFeeCents: ifExists(r.cleaningFeeCents, (f) => f),
  kind: "realty",
  meta: RealtyMeta.create(),
})
