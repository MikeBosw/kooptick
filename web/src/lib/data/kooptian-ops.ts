import { gql } from "@apollo/client"
import { KtgAbsence, NamedKtgResult } from "../ktg/ktg"
import {
  CreatePrefsIfAbsentMutation,
  InitAttributesQuery,
  InitPrefsQuery,
  UpdateKooptianAttributesMutation,
  UpdatePrefsMutation,
} from "../../generated/graphql"
import { useStream, useUpdate } from "./data-ops"
import { createEmptyKooptianPrefs, KooptianPrefs } from "../../entity/kooptian-prefs"

const INIT_PREFS = gql`
  query InitPrefs($username: String!) {
    kooptian(where: { username: { _eq: $username } }) {
      prefs
    }
  }
`

const STREAM_PREFS = gql`
  subscription StreamPrefs($username: String!) {
    kooptian(where: { username: { _eq: $username } }) {
      prefs
    }
  }
`

const INIT_ATTRIBUTES = gql`
  query InitAttributes($username: String!) {
    kooptian(where: { username: { _eq: $username } }) {
      waitlisted
      has_beta_features
      time_zone
    }
  }
`

const STREAM_ATTRIBUTES = gql`
  subscription StreamAttributes($username: String!) {
    kooptian(where: { username: { _eq: $username } }) {
      waitlisted
      has_beta_features
      time_zone
    }
  }
`

const UPDATE_PREFS = gql`
  mutation UpdatePrefs($username: String!, $value: jsonb!) {
    update_kooptian(where: { username: { _eq: $username } }, _set: { prefs: $value }) {
      returning {
        prefs
      }
    }
  }
`

const CREATE_PREFS_IF_ABSENT = gql`
  mutation CreatePrefsIfAbsent($username: String!, $value: jsonb!) {
    update_kooptian(
      where: { username: { _eq: $username }, prefs: { _is_null: true } }
      _set: { prefs: $value }
    ) {
      returning {
        prefs
      }
    }
  }
`

const UPDATE_ATTRIBUTES = gql`
  mutation UpdateKooptianAttributes($username: String!, $value: String!) {
    update_kooptian(where: { username: { _eq: $username } }, _set: { time_zone: $value }) {
      returning {
        time_zone
      }
    }
  }
`

export const useCreateKooptianPrefsIfAbsent = (): (() => Promise<void>) => {
  const emptyPrefs = createEmptyKooptianPrefs()
  const doUpdate = useUpdate<KooptianPrefs, CreatePrefsIfAbsentMutation>(
    "create_kooptian prefs_if_absent",
    CREATE_PREFS_IF_ABSENT,
    () => {
      return {
        __typename: "mutation_root",
        update_kooptian: {
          __typename: "kooptian_mutation_response",
          returning: [{ __typename: "kooptian", prefs: emptyPrefs }],
        },
      }
    },
    { kooptian_id: false, username: true }
  )
  return async () => {
    await doUpdate(emptyPrefs)
  }
}

export const useKooptianPrefs = (): NamedKtgResult<KooptianPrefs> => {
  return useStream<InitPrefsQuery, KooptianPrefs>(
    "prefs",
    INIT_PREFS,
    STREAM_PREFS,
    {
      reify: (data) => {
        const empty = createEmptyKooptianPrefs()
        const prefs = data.kooptian.map((k) => k.prefs).first() || {}
        return { ...empty, ...prefs }
      },
    },
    undefined
  )
}

export const useUpdateKooptianAttributes = (): ((value: {
  timeZone: string
}) => Promise<{ timeZone: string }>) => {
  const update = useUpdate<string, UpdateKooptianAttributesMutation>(
    "kooptian attributes",
    UPDATE_ATTRIBUTES,
    ({ value }) => {
      return {
        __typename: "mutation_root",
        update_kooptian: {
          __typename: "kooptian_mutation_response",
          returning: [{ __typename: "kooptian", time_zone: value }],
        },
      }
    },
    { username: true }
  )
  return async (value) => ({ timeZone: await update(value.timeZone) })
}

export const useUpdateKooptianPrefs = (): ((
  value: KooptianPrefs,
  variables?: { kooptian_id: boolean; username: boolean; value: boolean }
) => Promise<KooptianPrefs>) => {
  return useUpdate<KooptianPrefs, UpdatePrefsMutation>(
    "kooptian prefs",
    UPDATE_PREFS,
    ({ value }) => {
      return {
        __typename: "mutation_root",
        update_kooptian: {
          __typename: "kooptian_mutation_response",
          returning: [{ __typename: "kooptian", prefs: value }],
        },
      }
    },
    { kooptian_id: false, username: true }
  )
}

type KooptianAttributes = {
  waitlisted: boolean
  hasBetaFeatures: boolean
  timeZone?: string
}

export const useKooptianAttributes = (): NamedKtgResult<KooptianAttributes> => {
  return useStream<InitAttributesQuery, KooptianAttributes>(
    "attributes",
    INIT_ATTRIBUTES,
    STREAM_ATTRIBUTES,
    {
      reify: (data) => {
        return (
          data.kooptian
            .map((k) => ({
              waitlisted: k.waitlisted,
              hasBetaFeatures: k.has_beta_features,
              timeZone: k.time_zone || undefined,
            }))
            .first() || { waitlisted: false, hasBetaFeatures: false }
        )
      },
    },
    undefined
  )
}

export const useKooptianTimeZone = (orElse: string): NamedKtgResult<string> => {
  const { data, loading, error } = useKooptianAttributes()
  if (!data) {
    return { loading, error, name: "kooptian time zone" } as KtgAbsence & { name: string }
  }
  if (data.timeZone) {
    return { data: data.timeZone, loading, error, name: "kooptian time zone" }
  }
  return { data: orElse, loading, error, name: "kooptian time zone" }
}
