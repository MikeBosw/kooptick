package com.kooptick.fick.service.importer.hostfully

import com.google.common.flogger.FluentLogger
import com.kooptick.fick.common.time.WallClock
import com.kooptick.fick.entity.HostfullyCredentials
import com.kooptick.fick.entity.HostfullyIntegration
import com.kooptick.fick.entity.RealtyVendor
import com.kooptick.fick.entity.User
import com.kooptick.fick.hoom.HoomClient
import kotlinx.coroutines.GlobalScope
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class HostfullyImporterService @Inject private constructor(
        private val hostfullyImporter: HostfullyImporter,
        private val hoomFactory: HoomClient.Factory,
        private val clock: WallClock
        ) {
    private val logger = FluentLogger.forEnclosingClass()

    /**
     * Creates a new integration. If an integration already exists but was never successful,
     * replaces that integration. If an integration already exists and was successful at least once,
     * throws {@link IllegalStateException}.
     */
    fun createIntegration(user: User, credentials: HostfullyCredentials):
            HostfullyIntegration {
        logger.atInfo().log("importing Hostfully agencies for user ${user.username()}")
        val hoom = hoomFactory.create(user)
        val integrationWithoutId = HostfullyIntegration(
                id = null,
                created = clock.rightNow(),
                user = user.id(),
                credentials = credentials,
                lastImported = null,
                lastImportBlob = null,
                lastStatus = null,
                lastFailed = null,
                lastFailure = null)
        val integrationId = runBlocking {
            val existing: HostfullyIntegration? = hoom.getIntegration(RealtyVendor.HOSTFULLY)
            if (existing?.id != null) {
                if (existing.credentials != integrationWithoutId.credentials) {
                    if (existing.lastImported != null) {
                        throw IllegalStateException("attempted to replace a previously " +
                                "successful integration")
                    }
                    hoom.updateIntegration(existing.id, integrationWithoutId)
                }
                existing.id
            } else {
                hoom.createIntegration(integrationWithoutId)
            }
        }
        val integration = integrationWithoutId.copy(id = integrationId)
        GlobalScope.launch { hostfullyImporter.runImport(hoom, integration) }
        return integration
    }
}