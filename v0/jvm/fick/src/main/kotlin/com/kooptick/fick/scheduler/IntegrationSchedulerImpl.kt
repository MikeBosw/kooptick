package com.kooptick.fick.scheduler

import com.google.common.base.Preconditions.checkArgument
import com.google.common.collect.Maps
import com.google.common.collect.Ordering
import com.google.common.eventbus.EventBus
import com.google.common.eventbus.Subscribe
import com.google.common.flogger.FluentLogger
import com.kooptick.fick.common.coroutine.NonPrivateForDebugging
import com.kooptick.fick.common.time.WallClock
import com.kooptick.fick.entity.HostfullyIntegration
import com.kooptick.fick.entity.IntegrationStatus
import com.kooptick.fick.entity.RealtyVendor
import com.kooptick.fick.entity.User
import com.kooptick.fick.entity.event.HoomIntegrationCreated
import com.kooptick.fick.entity.event.HoomIntegrationUpdated
import com.kooptick.fick.entity.toIntegration
import com.kooptick.fick.hoom.HoomClientAdmin
import com.kooptick.fick.scheduler.SchedulerFlagz.HOSTFULLY_REFRESH_INTERVAL_MINUTES
import com.kooptick.fick.service.importer.hostfully.HostfullyImporter
import java.time.Duration
import java.time.Instant
import java.util.concurrent.CompletableFuture
import java.util.concurrent.ConcurrentMap
import java.util.stream.Collectors
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.coroutines.GlobalScope
import kotlinx.coroutines.future.future
import kotlinx.coroutines.launch
import kotlinx.coroutines.time.delay

private val IMPORT_REFRESH_INTERVAL = Duration.ofMinutes(HOSTFULLY_REFRESH_INTERVAL_MINUTES.get())

@Singleton
class IntegrationSchedulerImpl @Inject private constructor(
    private val hoomAdmin: HoomClientAdmin,
    private val importer: HostfullyImporter,
    bus: EventBus,
    private val clock: WallClock
) : IntegrationScheduler {

    private val logger = FluentLogger.forEnclosingClass()

    init {
        bus.register(this)
    }

    private val integrationByUser: ConcurrentMap<User, HostfullyIntegration> =
            Maps.newConcurrentMap()

    override suspend fun start() {
        logger.atInfo().log("loading integrations from Hoom")
        val integrationByUser =
                hoomAdmin.fetchIntegrations(hoomAdmin.fetchFreshFickHat(), RealtyVendor.HOSTFULLY)
        this.integrationByUser.putAll(integrationByUser.mapValues { kv ->
            val integration: HostfullyIntegration = kv.value.toIntegration()
            if (integration.lastStatus?.isTerminal == false) {
                if (integration.lastStatus != IntegrationStatus.ERROR_BAD_API_KEY) {
                    // an import with a valid API key was interrupted by a restart of Fick
                    return@mapValues integration.copy(lastStatus = IntegrationStatus.NOT_STARTED)
                }
            }
            return@mapValues integration
        })
        GlobalScope.launch {
            runImportsForever()
        }
        GlobalScope.launch {
            monitorImportsForever()
        }
    }

    @NonPrivateForDebugging
    suspend fun runImportsForever() {
        var count = integrationByUser.size
        logger.atInfo().log("running integrations forever, starting with %s integration(s)", count)
        while (true) {
            val newCount = integrationByUser.size
            if (newCount != count) {
                logger.atInfo().log("%s new integration(s) observed", newCount - count)
                count = integrationByUser.size
            }
            for ((user, integration) in integrationByUser) {
                if (integration.lastStatus == IntegrationStatus.ERROR_BAD_API_KEY) {
                    continue
                }
                if (integration.lastStatus != null && !integration.lastStatus.isTerminal) {
                    if (integration.lastStatus != IntegrationStatus.NOT_STARTED) {
                        // import is ongoing
                        continue
                    }
                }
                val timeSinceLastModified = getTimeSinceLastModified(integration)
                if (timeSinceLastModified < IMPORT_REFRESH_INTERVAL) {
                    continue
                }
                logger.atInfo().log("integration %s last succeeded or failed %s ago; running",
                        integration.id!!, timeSinceLastModified)
                GlobalScope.launch {
                    val started = integration.copy(lastStatus = IntegrationStatus.ALMOST_STARTED)
                    if (!compareAndSet(user, integration, started)) {
                        return@launch
                    }
                    importer.runImport(user, started)
                }
            }
            delay(Duration.ofMillis(250))
        }
    }

    private fun getTimeSinceLastModified(integration: HostfullyIntegration): Duration {
        val lastFailed = integration.lastFailed ?: Instant.MIN
        val lastImported = integration.lastImported ?: Instant.MIN
        val lastModified = maxOf(lastFailed, lastImported)
        return Duration.between(lastModified, clock.rightNow())
    }

    @NonPrivateForDebugging
    suspend fun monitorImportsForever() {
        var lackOfIntegrationsLogged = false
        while (true) {
            val schedule = integrationByUser.map { (user, integration) ->
                if (integration.lastStatus != IntegrationStatus.NOT_STARTED &&
                        integration.lastStatus?.isTerminal != true) {
                    return@map "integration ${integration.id} for user ${user.username()} is" +
                            " running right now"
                }
                if (integration.lastStatus == IntegrationStatus.ERROR_BAD_API_KEY) {
                    return@map "integration ${integration.id} for user ${user.username()} will " +
                            "not run again because its API key appears to be invalid"
                }
                val untilNext = Ordering.natural<Duration>().max(
                        IMPORT_REFRESH_INTERVAL - getTimeSinceLastModified(integration),
                        Duration.ZERO)
                return@map "integration ${integration.id} " +
                        "for user ${user.username()} will be run in ~ ${untilNext.toMinutes()}m"
            }.stream().collect(Collectors.joining("\n"))
            if (schedule.isNotEmpty()) {
                logger.atInfo().log("schedule: \n%s", schedule)
            } else if (!lackOfIntegrationsLogged) {
                logger.atInfo().log("no integrations to refresh")
                lackOfIntegrationsLogged = true
            }
            delay(Duration.ofMinutes(5))
        }
    }

    private fun compareAndSet(
        user: User,
        expected: HostfullyIntegration,
        update: HostfullyIntegration
    ): Boolean {
        checkArgument(expected != update, "compareAndSet won't work as intended!")
        return integrationByUser.compute(user) { _, i ->
            if (i != expected) {
                // another update attempt got here first
                i
            } else {
                // we won the race; update the integration
                update
            }
        } == update
    }

    @Subscribe
    fun onIntegrationCreated(event: HoomIntegrationCreated) {
        logger.atInfo().log("integration %s created for user %s", event.integration.id, event.user)
        integrationByUser[event.user] = event.integration.toIntegration()
    }

    @Subscribe
    fun onIntegrationUpdated(event: HoomIntegrationUpdated) {
        logger.atInfo().log(
                "integration %s updated for user %s from %s to %s",
                event.integration.id,
                event.user,
                integrationByUser[event.user]?.lastStatus,
                event.integration.last_status)
        integrationByUser[event.user] = event.integration.toIntegration()
    }

    override fun start4J(): CompletableFuture<Unit> {
        return GlobalScope.future { start() }
    }
}
