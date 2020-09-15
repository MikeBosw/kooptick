package com.kooptick.fick.scheduler

import java.util.concurrent.CompletableFuture

interface IntegrationScheduler {
    suspend fun start()
    fun start4J(): CompletableFuture<Unit>
}