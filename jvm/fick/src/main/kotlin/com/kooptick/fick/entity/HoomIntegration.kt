package com.kooptick.fick.entity

import com.google.gson.JsonElement
import java.time.Instant

private fun toEpochMilli(timestamp: String): Long {
    return Instant.from(HOOM_TIMESTAMP_FORMAT.parse(timestamp)).toEpochMilli()
}

fun HoomIntegrationForJson.forWeb() : HoomIntegrationForJsonWeb {
    return HoomIntegrationForJsonWeb(
            id = id,
            created = toEpochMilli(created),
            user = user,
            vendor = vendor,
            last_imported = last_imported?.let(::toEpochMilli),
            last_failed = last_failed?.let(::toEpochMilli),
            last_failure = last_failure
    )

}

fun <C : Any, I : Any> HasHoomIntegrationProps<C, I>.toJsonizable(): HoomIntegrationForJson {
    return HoomIntegrationForJson(
            id = id,
            created = HOOM_TIMESTAMP_FORMAT.format(created),
            user = user,
            vendor = vendor.name,
            credentials = credentials,
            last_imported = lastImported?.let(HOOM_TIMESTAMP_FORMAT::format),
            last_import_blob = lastImportBlob,
            last_failed = lastFailed?.let(HOOM_TIMESTAMP_FORMAT::format),
            last_failure = lastFailure
    )
}

fun <T: HasHoomIntegrationProps<*, *>> HoomIntegrationForJson.toIntegration(): T {
    if (RealtyVendor.HOSTFULLY.name.toUpperCase() == vendor.toUpperCase()) {
        val hostfullyCredentials: HostfullyCredentials
        if (credentials is JsonElement) {
            hostfullyCredentials = HostfullyCredentials(
                    credentials.asJsonObject.get("apiKey").asString)
        } else if (credentials is Map<*, *>) {
            hostfullyCredentials = HostfullyCredentials("${credentials["apiKey"]}")
        } else if (credentials is HostfullyCredentials) {
            hostfullyCredentials = credentials
        } else {
            throw IllegalArgumentException("unrecognized credentials type: $credentials")
        }
        val integration = HostfullyIntegration(
                id = id,
                created = Instant.from(HOOM_TIMESTAMP_FORMAT.parse(created)),
                user = user,
                credentials = hostfullyCredentials,
                lastImported = last_imported?.let(HOOM_TIMESTAMP_FORMAT::parse)?.let(Instant::from),
                lastImportBlob = last_import_blob,
                lastFailed = last_failed?.let(HOOM_TIMESTAMP_FORMAT::parse)?.let(Instant::from),
                lastFailure = last_failure
        )
        @Suppress("UNCHECKED_CAST")
        return integration as T
    } else {
        throw IllegalArgumentException("unsupported vendor: $this")
    }
}

enum class RealtyVendor {
    HOSTFULLY
}

sealed class HoomIntegration

interface HasHoomIntegrationProps<Credentials, ImportBlob> {
    val id: String?
    val created: Instant
    val user: String
    val vendor: RealtyVendor
    val credentials: Credentials
    val lastImported: Instant?
    val lastImportBlob: ImportBlob?
    val lastFailed: Instant?
    val lastFailure: String?
}

typealias HoomIntegrationFromJson = HoomIntegrationForJson

data class HoomIntegrationForJson(
        val id: String?,
        val created: String,
        val user: String,
        val vendor: String,
        val credentials: Any,
        val last_imported: String?,
        val last_import_blob: Any?,
        val last_failed: String?,
        val last_failure: String?
)

data class HoomIntegrationForJsonWeb(
        val id: String?,
        val created: Long?,
        val user: String,
        val vendor: String,
        val last_imported: Long?,
        val last_failed: Long?,
        val last_failure: String?
)

data class HostfullyIntegration(
        override val id: String?,
        override val created: Instant,
        override val user: String,
        override val credentials: HostfullyCredentials,
        override val lastImported: Instant?,
        override val lastImportBlob: Any?,
        override val lastFailed: Instant?,
        override val lastFailure: String?
) : HasHoomIntegrationProps<HostfullyCredentials, Any>, HoomIntegration() {
    override val vendor: RealtyVendor
        get() = RealtyVendor.HOSTFULLY
}