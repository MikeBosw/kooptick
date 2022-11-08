import { KubscriptionTier as KubscriptionTierFromKtg } from "../../../generated/graphql"
import Arrays from "../../arrays"

Arrays.extend()

export type KubscriptionTier = "starter" | "pro"

export type KubscriptionPlanFromKtg = Pick<
  KubscriptionTierFromKtg,
  "id" | "flat_rate_cents" | "realties_included" | "cents_per_additional"
>

export type KubscriptionPlan = Pick<
  KubscriptionTierFromKtg,
  "id" | "flat_rate_cents" | "realties_included" | "cents_per_additional"
> & { id: KubscriptionTier } & { name: string }

export type KubscriptionPlans = { [k in KubscriptionTier]: KubscriptionPlan }

export const plansFromKtg = (defs: ReadonlyArray<KubscriptionPlanFromKtg>): KubscriptionPlans => {
  const starter = defs
    .filter((value) => value.id.toLowerCase() === "starter")
    .map(
      (value) =>
        ({
          ...value,
          name: "Starter Plan",
          id: "starter",
        } as KubscriptionPlan)
    )
    .first()
  const pro = defs
    .filter((value) => value.id.toLowerCase() === "pro")
    .map(
      (value) =>
        ({
          ...value,
          name: "Pro Plan",
          id: "pro",
        } as KubscriptionPlan)
    )
    .first()
  if (starter === undefined || pro === undefined) {
    throw new Error(`missing one or both tiers: ${JSON.stringify(defs)}`)
  }
  return { starter, pro }
}
