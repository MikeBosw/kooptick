import { gql } from "@apollo/client"
import { KtgResult } from "../ktg/ktg"
import { CreateActivityMutation, InitActivitiesQuery } from "../../generated/graphql"
import { useStream, useUpdate } from "./data-ops"
import ActivityBase from "../../entity/activity-base"
import { ActivityFromKtg, activityTemplateFromKtg } from "./transform/activity-transform"
import Kooptian from "../../entity/kooptian"
import { be } from "../nulls"

const INIT_ACTIVITIES = gql`
  query InitActivities($username: String!) {
    activity(where: { kooptian: { username: { _eq: $username } } }) {
      cost_cents
      details
      name
      id
    }
  }
`

const STREAM_ACTIVITIES = gql`
  subscription StreamActivities($username: String!) {
    activity(where: { kooptian: { username: { _eq: $username } } }) {
      cost_cents
      details
      name
      id
    }
  }
`

const CREATE_ACTIVITY = gql`
  mutation CreateActivity($value: activity_insert_input!) {
    insert_activity_one(object: $value) {
      kooptian_id
      cost_cents
      details
      name
    }
  }
`

export const useActivityBases = (): KtgResult<readonly ActivityBase[]> => {
  return useStream<InitActivitiesQuery, readonly ActivityBase[]>(
    "activity_bases",
    INIT_ACTIVITIES,
    STREAM_ACTIVITIES,
    { reify: (data) => data.activity.map((a) => activityTemplateFromKtg(a)) },
    undefined
  )
}

export const useCreateActivityBase = (
  kooptian?: Kooptian
): ((value: ActivityBase) => Promise<ActivityBase>) => {
  const update = useUpdate<ActivityFromKtg & { kooptian_id: string }, CreateActivityMutation>(
    "activity",
    CREATE_ACTIVITY,
    ({ value }) => {
      return {
        __typename: "mutation_root",
        insert_activity_one: {
          __typename: "activity",
          name: value.name,
          details: value.details,
          id: value.id,
          cost_cents: value.cost_cents,
          kooptian_id: be(kooptian).id,
        },
      }
    },
    { username: false, kooptian_id: false }
  )
  return async (value) => {
    if (!kooptian) {
      throw new Error("not logged in")
    }
    const { name, details, costCents, id } = value
    const result = await update({
      name,
      details,
      cost_cents: costCents,
      id,
      kooptian_id: kooptian.id,
    })
    return activityTemplateFromKtg(result)
  }
}
