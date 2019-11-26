package com.kooptick.fick.common.coroutine

import java.util.concurrent.CompletableFuture
import kotlinx.coroutines.GlobalScope
import kotlinx.coroutines.future.future

interface Supplier<T> {
    suspend fun supply(): T
}

fun <T> runAsync(supplier: Supplier<T>): CompletableFuture<T> = GlobalScope.future { supplier.supply() }
