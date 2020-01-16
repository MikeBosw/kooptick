package com.kooptick.fick.entity

import java.time.Instant

fun <C : Any, I : Any> HasHoomIntegrationProps<C, I>.toJsonizable(): HoomIntegrationForJson {
    return HoomIntegrationForJson(
            id = id,
            created = formatter.format(created),
            user = user,
            vendor = vendor.name,
            credentials = credentials,
            last_imported = lastImported?.let(formatter::format),
            last_import_blob = lastImportBlob
    )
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
}

data class HoomIntegrationForJson(
        val id: String?,
        val created: String,
        val user: String,
        val vendor: String,
        val credentials: Any,
        val last_imported: String?,
        val last_import_blob: Any?
)

data class HostfullyIntegration(
        override val id: String?,
        override val created: Instant,
        override val user: String,
        override val credentials: HostfullyCredentials,
        override val lastImported: Instant?,
        override val lastImportBlob: Any?
) : HasHoomIntegrationProps<HostfullyCredentials, Any>, HoomIntegration() {
    override val vendor: RealtyVendor
        get() = RealtyVendor.HOSTFULLY
}