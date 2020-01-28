package com.kooptick.fick.hostfully

import com.google.gson.JsonElement
import com.kooptick.fick.entity.HostfullyCredentials

interface HostfullyHttp {
    suspend fun get(uri: String, credentials: HostfullyCredentials): JsonElement
}