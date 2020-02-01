package com.kooptick.fick.hostfully

import com.google.common.collect.ImmutableList
import com.google.common.collect.ImmutableSet
import com.kooptick.fick.entity.HoomRealty
import com.kooptick.fick.entity.HostfullyAgency
import com.kooptick.fick.entity.HostfullyBooking
import com.kooptick.fick.entity.HostfullyCredentials
import com.kooptick.fick.entity.HostfullyOrder
import com.kooptick.fick.entity.HostfullyRealty

interface HostfullyClient {
    suspend fun getAgencies(credentials: HostfullyCredentials): ImmutableList<HostfullyAgency>
    suspend fun getRealties(agency: HostfullyAgency, credentials: HostfullyCredentials):
            ImmutableSet<HostfullyRealty>
    suspend fun getBookings(
            agency: HostfullyAgency, realty: HoomRealty, credentials: HostfullyCredentials):
            ImmutableList<HostfullyBooking>

    suspend fun getOrders(agency: HostfullyAgency, realty: HoomRealty, credentials: HostfullyCredentials): ImmutableList<HostfullyOrder>
    suspend fun getOrder(booking: HostfullyBooking, credentials: HostfullyCredentials): HostfullyOrder
}