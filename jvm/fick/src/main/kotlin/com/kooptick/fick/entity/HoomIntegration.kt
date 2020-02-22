package com.kooptick.fick.entity

import com.google.gson.JsonElement
import java.time.Instant

private fun toEpochMilli(timestamp: String): Long {
    return Instant.from(HOOM_TIMESTAMP_FORMAT.parse(timestamp)).toEpochMilli()
}

fun HoomIntegrationForJson.forWeb(): HoomIntegrationForJsonWeb {
    return HoomIntegrationForJsonWeb(
            id = id,
            created = toEpochMilli(created),
            user = user,
            vendor = vendor,
            last_imported = last_imported?.let(::toEpochMilli),
            last_status = last_status,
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
            last_status = lastStatus?.name?.toUpperCase(),
            last_failed = lastFailed?.let(HOOM_TIMESTAMP_FORMAT::format),
            last_failure = lastFailure
    )
}

fun <T : HasHoomIntegrationProps<*, *>> HoomIntegrationForJson.toIntegration(): T {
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
                lastStatus = last_status?.let(IntegrationStatus::valueOf),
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

enum class IntegrationStatus(val isTerminal: Boolean) {
    // Fick manages imports, so it's ok to use an enum for this. Some rollback synchronization
    // headaches would be possible if the Hoom DB were ahead and Fick needed to be reverted. We'll
    // be alright though as long as we breathe deeply enough.
    NOT_STARTED(false),
    // this is a special one used for scheduling logic. it doesn't end up in the database. not that
    // it'd be a problem if it did.
    ALMOST_STARTED(false),
    STARTED(false),
    ERROR_BAD_API_KEY(true),
    ERROR_NO_AGENCIES(true),
    ERROR_MULTIPLE_AGENCIES(true),
    ERROR_UNKNOWN(true),
    FETCHED_REALTIES(false),
    STORED_REALTIES(false),
    STORED_ALL_BOOKINGS(false),
    STORED_ALL_BOOKINGS_WITH_FINANCES(true);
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
    val lastStatus: IntegrationStatus?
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
    val last_status: String?,
    val last_failed: String?,
    val last_failure: String?
)

data class HoomIntegrationForJsonWeb(
    val id: String?,
    val created: Long?,
    val user: String,
    val vendor: String,
    val last_imported: Long?,
    val last_status: String?,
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
    override val lastStatus: IntegrationStatus?,
    override val lastFailed: Instant?,
    override val lastFailure: String?
) : HasHoomIntegrationProps<HostfullyCredentials, Any>, HoomIntegration() {
    override val vendor: RealtyVendor
        get() = RealtyVendor.HOSTFULLY
}
