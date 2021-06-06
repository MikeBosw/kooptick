import { LAST_PP_CHANGE } from "./pp"
import { LAST_TOS_CHANGE } from "./tos"

export const LAST_PP_OR_TOS_CHANGE = `${Math.max(LAST_TOS_CHANGE, LAST_PP_CHANGE)}`
