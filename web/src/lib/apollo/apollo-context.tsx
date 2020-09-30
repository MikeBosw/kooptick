import React from "react"
import { KtgState } from "./apollo"
import { ApolloClient } from "apollo-client"

// On the client, we store the Apollo Client in the following variable.
// This prevents the client from reinitializing between page transitions.
const globalApolloClient: ApolloClient<KtgState> | null = null
