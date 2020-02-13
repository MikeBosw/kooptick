package com.kooptick.fick.scheduler

import com.google.common.base.Preconditions.checkArgument
import com.google.common.collect.Maps
import com.google.common.collect.Ordering
import com.google.common.eventbus.EventBus
import com.google.common.eventbus.Subscribe
import com.google.common.flogger.FluentLogger
import com.kooptick.fick.common.time.WallClock
import com.kooptick.fick.entity.HostfullyIntegration
import com.kooptick.fick.entity.IntegrationStatus
import com.kooptick.fick.entity.RealtyVendor
import com.kooptick.fick.entity.User
import com.kooptick.fick.entity.event.HoomIntegrationCreated
import com.kooptick.fick.entity.event.HoomIntegrationUpdated
import com.kooptick.fick.entity.toIntegration
import com.kooptick.fick.hoom.HoomClientAdmin
import com.kooptick.fick.service.importer.hostfully.HostfullyImporter
import kotlinx.coroutines.GlobalScope
import kotlinx.coroutines.future.future
import kotlinx.coroutines.launch
import kotlinx.coroutines.time.delay
import java.time.Duration
import java.time.Instant
import java.util.concurrent.CompletableFuture
import java.util.concurrent.ConcurrentMap
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class IntegrationSchedulerImpl @Inject private constructor(
        private val hoomAdmin: HoomClientAdmin,
        private val importer: HostfullyImporter,
        bus: EventBus,
        private val clock: WallClock) : IntegrationScheduler {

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
            integration
        })
        GlobalScope.launch {
            runImportsForever()
        }
    }

    private suspend fun runImportsForever() {
        logger.atInfo().log("running integrations forever, starting with %s integrations",
                integrationByUser.size)
        while (true) {
            var nextUp = Instant.MIN
            for ((user, integration) in integrationByUser) {
                if (integration.lastStatus != null && !integration.lastStatus.isTerminal) {
                    // import is ongoing
                    continue
                }
                val lastModified =
                        maxOf(integration.lastFailed, integration.lastImported, Ordering.natural())
                val timeSinceLastModified = Duration.between(lastModified, clock.rightNow())
                if (timeSinceLastModified < Duration.ofMinutes(60)) {
                    nextUp = maxOf(nextUp, lastModified, Ordering.natural())
                    continue;
                }
                GlobalScope.launch {
                    val unstarted = integration.copy(lastStatus = IntegrationStatus.NOT_STARTED)
                    if (!compareAndSet(user, integration, unstarted)) {
                        return@launch
                    }
                    importer.runImport(user, unstarted)
                }
            }
            val wallTime = clock.rightNow()
            val waitUntil = if (nextUp != Instant.MIN) {
                nextUp.plusMillis(100)
            } else {
                clock.rightNow().plus(Duration.ofMillis(250))
            }
            delay(Duration.between(wallTime, waitUntil))
        }
    }

    private fun compareAndSet(
            user: User, expected: HostfullyIntegration, update: HostfullyIntegration): Boolean {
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

    @Suppress("RedundantVisibilityModifier")
    @Subscribe
    fun onIntegrationUpdated(event: HoomIntegrationUpdated) {
        logger.atInfo().log(
                "integration %s updated for user %s from %s to %s",
                event.integration.id,
                event.user,
                integrationByUser[event.user]?.lastStatus)
        integrationByUser[event.user] = event.integration.toIntegration()
    }

    override fun start4J(): CompletableFuture<Unit> {
        return GlobalScope.future { start() }
    }
}