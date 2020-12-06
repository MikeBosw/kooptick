import { gql } from "@apollo/client"
import { KtgResult } from "../ktg/ktg"
import { InitPrefsQuery } from "../../generated/graphql"
import { useStream } from "./data-ops"
import { createEmptyKooptianPrefs, KooptianPrefs } from "../../entity/kooptian-prefs"

const INIT_PREFS = gql`
  query InitPrefs($username: String!) {
    kooptian(where: { username: { _eq: $username } }) {
      prefs
    }
  }
`

const STREAM_PREFS = gql`
  subscription InitPrefs($username: String!) {
    kooptian(where: { username: { _eq: $username } }) {
      prefs
    }
  }
`

const UPDATE_PREFS = gql`
  mutation MyMutation($username: String!, $prefs: jsonb!) {
    update_kooptian(where: { username: { _eq: $username } }, _set: { prefs: $prefs }) {
      returning {
        prefs
      }
    }
  }
`

export const useKooptianPrefs = (): KtgResult<KooptianPrefs> => {
  return useStream<InitPrefsQuery, KooptianPrefs>(
    "prefs",
    INIT_PREFS,
    STREAM_PREFS,
    (data) => data.kooptian.map((k) => k.prefs).first() || createEmptyKooptianPrefs()
  )
}
