package com.kooptick.fick.service.importer.hostfully

import com.kooptick.fick.entity.HostfullyCredentials
import com.kooptick.fick.entity.HostfullyIntegration
import com.kooptick.fick.entity.User

interface HostfullyImporter {
    fun createIntegration(user: User, credentials: HostfullyCredentials): HostfullyIntegration
}