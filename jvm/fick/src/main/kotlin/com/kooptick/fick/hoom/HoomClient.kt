package com.kooptick.fick.hoom

import com.google.common.collect.ImmutableMap
import com.google.common.collect.ImmutableSet
import com.kooptick.fick.entity.HoomBooking
import com.kooptick.fick.entity.HoomRealty
import com.kooptick.fick.entity.User
import java.util.concurrent.CompletableFuture

interface HoomClient {
    val user: User
    suspend fun getRealties(): ImmutableSet<HoomRealty>
    suspend fun updateRealties(realties: ImmutableSet<HoomRealty>)
    suspend fun createRealties(realties: ImmutableSet<HoomRealty>)
    suspend fun updateBookings(realties: ImmutableMap<HoomRealty, HoomBooking>)

    interface Factory {
        fun create(user: User): HoomClient
    }
}
