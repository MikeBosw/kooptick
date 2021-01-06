import { gql, useMutation } from "@apollo/client"
import Kooptian from "../../entity/kooptian"
import Client from "../../entity/client"
import { KtgResult } from "../ktg/ktg"
import {
  InitClientsQuery,
  UpdateClientMutation,
  UpdateClientMutationVariables,
} from "../../generated/graphql"
import { clientFromKtg } from "./transform/client-transform"
import { useStream } from "./data-ops"
import JsonSafe from "../json-safe"
import BookingValuation from "../../entity/booking-valuation"
import { bookingValuationFromKtg } from "./transform/booking-valuation-transform"
import { be } from "../nulls"
import { getManagementRate } from "../invoice/booking-computation"
import { useCreateBookingValuation } from "./booking-valuation-ops"
import { createDefaultClientBookingValuation } from "../invoice/client-computation"
import { useAuth } from "../auth/auth-context"

export type KooptianClients = {
  readonly kooptian: Kooptian
  readonly clients: ReadonlyArray<Client>
  readonly bookingValuationByClientId: ReadonlyMap<string, BookingValuation>
}

const INIT_CLIENTS = gql`
  query InitClients($username: String!) {
    client(where: { kooptian: { username: { _eq: $username } } }) {
      email
      first_name
      id
      last_name
      phone_number
      prefs
      management_rate
      hostfully_client {
        blob
      }
      realtiesByCustomClientId_aggregate {
        aggregate {
          count
        }
      }
      realties_aggregate {
        aggregate {
          count
        }
      }
      booking_valuation {
        id
        named_fee_formulas
        net_income_formula
        is_default
        field_names
        isPlaceholder
      }
    }
  }
`

const STREAM_CLIENTS = gql`
  subscription StreamClients($username: String!) {
    client(where: { kooptian: { username: { _eq: $username } } }) {
      email
      first_name
      id
      last_name
      phone_number
      prefs
      management_rate
      hostfully_client {
        blob
      }
      realtiesByCustomClientId_aggregate {
        aggregate {
          count
        }
      }
      realties_aggregate {
        aggregate {
          count
        }
      }
      booking_valuation {
        id
        named_fee_formulas
        net_income_formula
        is_default
        field_names
        isPlaceholder
      }
    }
  }
`

const UPDATE_CLIENT = gql`
  mutation UpdateClient(
    $username: String!
    $id: uuid!
    $prefs: jsonb
    $management_rate: numeric
    $default_booking_valuation_id: uuid
    $named_fee_formulas: jsonb!
    $net_income_formula: jsonb!
  ) {
    update_client(
      where: { id: { _eq: $id } }
      _set: {
        management_rate: $management_rate
        prefs: $prefs
        default_booking_valuation_id: $default_booking_valuation_id
      }
    ) {
      returning {
        prefs
        management_rate
        default_booking_valuation_id
      }
    }
    update_booking_valuation(
      where: { isPlaceholder: { _eq: true }, kooptian: { username: { _eq: $username } } }
      _set: { named_fee_formulas: $named_fee_formulas, net_income_formula: $net_income_formula }
    ) {
      returning {
        id
      }
    }
  }
`

export const useClientStream = (): KtgResult<KooptianClients> => {
  return useStream<InitClientsQuery, KooptianClients>(
    "clients",
    INIT_CLIENTS,
    STREAM_CLIENTS,
    (data, kooptian) => {
      const clients = data.client.filter(
        (c) =>
          c.realtiesByCustomClientId_aggregate?.aggregate?.count ||
          c.realties_aggregate?.aggregate?.count ||
          0
      )
      return {
        clients: clients
          .map((c) => clientFromKtg(c))
          .sortStable((a, b) => {
            return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
          }),
        kooptian,
        bookingValuationByClientId: new Map(
          clients
            .filter((c) => !!c.booking_valuation)
            .map((c) => [c.id, bookingValuationFromKtg(be(c.booking_valuation), "validate")])
        ),
      }
    }
  )
}

export const useUpdateClient = (): ((
  value: Client,
  bookingValuation: BookingValuation
) => Promise<Client>) => {
  const { kooptian } = useAuth()
  const [doUpdate] = useMutation<UpdateClientMutation, UpdateClientMutationVariables>(
    UPDATE_CLIENT,
    {
      optimisticResponse: (vars) => {
        return {
          __typename: "mutation_root",
          update_client: {
            __typename: "client_mutation_response",
            returning: [
              {
                __typename: "client",
                management_rate: vars.management_rate,
                prefs: vars.prefs,
              },
            ],
          },
        }
      },
    }
  )
  return async (value, bookingValuation) => {
    if (!kooptian) {
      throw new Error("non-logged-in kooptian was invited to update a client")
    }
    console.log(`updating client ${value.name}`)
    const { data, errors } = await doUpdate({
      variables: {
        id: value.id,
        prefs: undefined,
        management_rate: getManagementRate(bookingValuation),
        default_booking_valuation_id: bookingValuation.id,
        username: kooptian.username,
        named_fee_formulas: bookingValuation.namedFees,
        net_income_formula: bookingValuation.netIncome,
      },
    })
    const result = data?.update_client?.returning[0]
    if (errors || !result) {
      throw new Error(`error updating client: ${JsonSafe.stringify(errors)}`)
    }
    return { ...value, managementRate: result.management_rate }
  }
}

export const useCreateClientBookingValuation = (): ((
  client: Client,
  valuation: BookingValuation
) => Promise<BookingValuation>) => {
  const { kooptian } = useAuth()
  if (!kooptian) {
    return async () => {
      throw new Error("not logged in")
    }
  }
  // this is racy and will eventually bite me in the ass. should be a multi-statement gql mutation.
  const createValuation = useCreateBookingValuation()
  const updateClient = useUpdateClient()

  return async (client, toCreate) => {
    const valuation = await createValuation(toCreate)
    await updateClient(client, valuation)
    return valuation
  }
}
