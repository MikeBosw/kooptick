package com.kooptick.fick.common.coroutine

import kotlinx.coroutines.GlobalScope
import kotlinx.coroutines.future.future
import java.util.concurrent.CompletableFuture

interface Supplier<T> {
    suspend fun supply(): T
}

fun <T> runAsync(supplier: Supplier<T>): CompletableFuture<T> = GlobalScope.future { supplier.supply() }