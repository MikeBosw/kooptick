package com.kooptick.fick.hoom

import com.google.common.collect.ImmutableList
import com.google.common.collect.ImmutableSet
import com.kooptick.fick.entity.HasHoomIntegrationProps
import com.kooptick.fick.entity.HoomBooking
import com.kooptick.fick.entity.HoomBookingForJson
import com.kooptick.fick.entity.HoomRealty
import com.kooptick.fick.entity.HoomRealtyStub
import com.kooptick.fick.entity.RealtyVendor
import com.kooptick.fick.entity.User

/** Client for Hoom endpoints that pertain to a single user. */
interface HoomClient {
    val user: User
    suspend fun getRealties(): Set<HoomRealty>
    suspend fun updateRealties(realties: Set<HoomRealty>)
    suspend fun updateRealty(realty: HoomRealty)
    suspend fun createRealties(realties: List<HoomRealtyStub>): ImmutableList<HoomRealty>
    suspend fun createVendorBookings(bookings: List<HoomBooking>)
    suspend fun updateVendorBookings(bookings: List<HoomBooking>)

    interface Factory {
        fun create(user: User): HoomClient
    }

    suspend fun getBookings(realty: HoomRealty): ImmutableList<HoomBooking>
    suspend fun updateBooking(bookingId: String, booking: HoomBooking)
    suspend fun deleteBooking(bookingId: String)
    suspend fun <C : Any, I : Any> createIntegration(integration: HasHoomIntegrationProps<C, I>):
            String
    suspend fun <I: HasHoomIntegrationProps<*, *>> getIntegration(vendor: RealtyVendor): I?
    suspend fun deleteIntegration(integrationId: String)
    suspend fun <C : Any, I : Any> updateIntegration(integrationId: String,
                                                     integration: HasHoomIntegrationProps<C, I>)
}
