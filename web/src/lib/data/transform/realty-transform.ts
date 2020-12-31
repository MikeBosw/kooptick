import { Realty as RealtyKtg } from "../../../generated/graphql"
import Realty, { RealtyMeta } from "../../../entity/realty"

export const realtyFromKtg = (
  r: Pick<RealtyKtg, "id" | "address" | "name" | "time_zone_id" | "archived">
): Realty => ({ ...r, kind: "realty", meta: RealtyMeta.create() })
