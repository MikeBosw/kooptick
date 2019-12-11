package com.kooptick.fick.entity

import java.time.Instant

fun HoomIntegration.toJsonizable(): HoomIntegrationForJson {
    return HoomIntegrationForJson(
            id = id,
            created = formatter.format(created),
            user = user,
            vendor = vendor,
            credentials = credentials,
            last_imported = formatter.format(lastImported),
            last_import_blob = lastImportBlob
    )
}

data class HoomIntegration(
        val id: String?,
        val created: Instant,
        val user: String,
        val vendor: String,
        val credentials: Any,
        val lastImported: Instant,
        val lastImportBlob: Any
)

data class HoomIntegrationForJson(
        val id: String?,
        val created: String,
        val user: String,
        val vendor: String,
        val credentials: Any,
        val last_imported: String,
        val last_import_blob: Any
)
