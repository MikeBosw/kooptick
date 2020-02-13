package com.kooptick.fick.service.importer.hostfully

import com.kooptick.fick.entity.HostfullyIntegration
import com.kooptick.fick.entity.User

interface HostfullyImporter {
    suspend fun runImport(user: User, integration: HostfullyIntegration)
}