package com.kooptick.fick.service.importer.hostfully

import com.kooptick.fick.entity.HostfullyIntegration
import com.kooptick.fick.hoom.HoomClient

interface HostfullyImporter {
    suspend fun runImport(hoom: HoomClient, integration: HostfullyIntegration)
}