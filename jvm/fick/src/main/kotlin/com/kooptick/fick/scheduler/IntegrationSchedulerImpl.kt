package com.kooptick.fick.scheduler

import com.kooptick.fick.hoom.HoomClientAdmin
import kotlinx.coroutines.GlobalScope
import kotlinx.coroutines.future.future
import java.util.concurrent.CompletableFuture
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class IntegrationSchedulerImpl @Inject private constructor(val hoomAdmin: HoomClientAdmin) : IntegrationScheduler {
    override suspend fun start() {

    }

    override fun start4J(): CompletableFuture<Unit> {
        return GlobalScope.future { start() }
    }
}