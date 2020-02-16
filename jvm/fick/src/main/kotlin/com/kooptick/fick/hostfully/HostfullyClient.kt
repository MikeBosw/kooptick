package com.kooptick.fick.hostfully

import com.google.common.collect.ImmutableList
import com.google.common.collect.ImmutableSet
import com.kooptick.fick.entity.HoomBookingId
import com.kooptick.fick.entity.HoomRealty
import com.kooptick.fick.entity.HostfullyAgency
import com.kooptick.fick.entity.HostfullyBooking
import com.kooptick.fick.entity.HostfullyCredentials
import com.kooptick.fick.entity.HostfullyLead
import com.kooptick.fick.entity.HostfullyOrder
import com.kooptick.fick.entity.HostfullyRealty

interface HostfullyClient {
    suspend fun getAgencies(credentials: HostfullyCredentials): ImmutableList<HostfullyAgency>
    suspend fun getRealties(agency: HostfullyAgency, credentials: HostfullyCredentials):
            ImmutableSet<HostfullyRealty>

    /**
     * Hostfully's API divides the notion of a booking into two concepts: the lead and the order.
     * The lead has check-in and check-out dates. The order has the financial info we need.
     * Unfortunately, and horribly, leads and orders have different ids and the way to map from
     * lead to order is to query for an order using the lead id - one by one!
     */
    suspend fun getLeads(
            agency: HostfullyAgency, realty: HoomRealty, credentials: HostfullyCredentials):
            ImmutableList<HostfullyLead>

    /**
     * Hostfully's API divides the notion of a booking into two concepts: the lead and the order.
     * The lead has check-in and check-out dates. The order has the financial info we need.
     * Unfortunately, and horribly, leads and orders have different ids and the way to map from
     * lead to order is to query for an order using the lead id - one by one!
     */
    suspend fun getOrders(
            agency: HostfullyAgency, realty: HoomRealty, credentials: HostfullyCredentials):
            ImmutableList<HostfullyOrder>

    suspend fun getOrder(
            bookingId: HoomBookingId, booking: HostfullyBooking, credentials: HostfullyCredentials):
            HostfullyOrder?
}