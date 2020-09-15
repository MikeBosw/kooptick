package com.kooptick.fick.hoom

import com.google.common.collect.ImmutableMap
import com.google.common.collect.ImmutableSet
import com.kooptick.fick.entity.HoomIntegrationForJson
import com.kooptick.fick.entity.RealtyVendor
import com.kooptick.fick.entity.User
import java.util.Optional
import java.util.concurrent.CompletableFuture

/** Client for Hoom endpoints that do not pertain to a single user. */
interface HoomClientAdmin {
    suspend fun fetchUsers(hat: String): ImmutableSet<User>
    /** The Hoom Access Token needed to execute commands as Fick (a superuser). */
    suspend fun fetchFreshFickHat(): String
    /** The Hoom Access Token needed to execute commands as Fick (a superuser). */
    fun fetchFreshFickHat4J(): CompletableFuture<String>
    fun ifFresh(hat: String?): Optional<String>
    suspend fun fetchIntegrations(hat: String, vendor: RealtyVendor):
            ImmutableMap<User, HoomIntegrationForJson>
}
