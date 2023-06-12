import { KubscriptionTier as KubscriptionTierFromKtg } from "../../../generated/graphql"
import Arrays from "../../arrays"

Arrays.extend()

export type KubscriptionTier = "basic" | "starter" | "pro"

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
  const basic = defs
    .filter((value) => value.id.toLowerCase() === "basic")
    .map(
      (value) =>
        ({
          ...value,
          name: "Basic Plan",
          id: "basic",
        } as KubscriptionPlan)
    )
    .first()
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
          name: "Premium Plan",
          id: "pro",
        } as KubscriptionPlan)
    )
    .first()
  if (basic === undefined || starter === undefined || pro === undefined) {
    throw new Error(`missing one or more tiers: ${JSON.stringify(defs)}`)
  }
  return { basic, starter, pro }
}
