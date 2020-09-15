package com.kooptick.fick.hostfully

import com.google.common.collect.ImmutableSet
import com.google.gson.JsonElement
import com.kooptick.fick.entity.HostfullyCredentials

interface HostfullyHttp {
    suspend fun get(uri: String, credentials: HostfullyCredentials,
                    okStatuses: Set<Int> = ImmutableSet.of()): JsonElement
}