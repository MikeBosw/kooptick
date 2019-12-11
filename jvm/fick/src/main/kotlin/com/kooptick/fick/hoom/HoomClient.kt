package com.kooptick.fick.hoom

import com.google.common.collect.ImmutableMap
import com.google.common.collect.ImmutableSet
import com.kooptick.fick.entity.HoomBooking
import com.kooptick.fick.entity.HoomIntegration
import com.kooptick.fick.entity.HoomRealty
import com.kooptick.fick.entity.HoomRealtyStub
import com.kooptick.fick.entity.User

/** Client for Hoom endpoints that pertain to a single user. */
interface HoomClient {
    val user: User
    suspend fun getRealties(): ImmutableSet<HoomRealty>
    suspend fun updateRealties(realties: ImmutableSet<HoomRealty>)
    suspend fun createRealties(realties: ImmutableSet<HoomRealtyStub>)
    suspend fun createBookings(bookingByRealty: ImmutableMap<HoomRealty, HoomBooking>)

    interface Factory {
        fun create(user: User): HoomClient
    }

    suspend fun updateBooking(bookingId: String, booking: HoomBooking)
    suspend fun deleteBooking(bookingId: String)
    suspend fun createIntegration(integration: HoomIntegration)
    suspend fun deleteIntegration(integrationId: String)
    suspend fun updateIntegration(integrationId: String, integration: HoomIntegration)
}
