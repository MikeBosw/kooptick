package com.kooptick.fick.hostfully

import com.google.common.collect.ImmutableList
import com.google.common.collect.ImmutableSet
import com.google.common.flogger.FluentLogger
import com.google.gson.Gson
import com.google.gson.reflect.TypeToken
import com.kooptick.fick.common.time.WallClock
import com.kooptick.fick.entity.HoomRealty
import com.kooptick.fick.entity.HostfullyAgency
import com.kooptick.fick.entity.HostfullyBooking
import com.kooptick.fick.entity.HostfullyBookingDetails
import com.kooptick.fick.entity.HostfullyCredentials
import com.kooptick.fick.entity.HostfullyRealty
import com.kooptick.fick.entity.HostfullyRealtyDetails
import java.time.Duration
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class HostfullyClientImpl @Inject private constructor(
    private val gson: Gson,
    private val http: HostfullyHttp,
    private val clock: WallClock
): HostfullyClient {

    private val logger = FluentLogger.forEnclosingClass()

    override suspend fun getAgencies(credentials: HostfullyCredentials):
            ImmutableList<HostfullyAgency> {
        logger.atInfo().log("fetching agencies")
        return ImmutableList.copyOf(
                gson.fromJson<List<HostfullyAgency>>(
                        http.get("agencies/", credentials),
                        object : TypeToken<List<HostfullyAgency?>?>() {}.type))
    }

    override suspend fun getRealties(agency: HostfullyAgency, credentials: HostfullyCredentials):
            ImmutableSet<HostfullyRealty> {
        logger.atInfo().log("fetching realties for agency %s", agency.uid)
        val blob = http.get("properties/?agencyUid=${agency.uid}", credentials)
        val realties = blob.asJsonArray.map { e ->
            HostfullyRealty(
                    details = gson.fromJson(e, HostfullyRealtyDetails::class.java),
                    source = e
            )
        }
        return ImmutableSet.copyOf(realties)
    }

    override suspend fun getBookings(
            agency: HostfullyAgency, realty: HoomRealty, credentials: HostfullyCredentials):
            ImmutableList<HostfullyBooking> {
        checkNotNull(realty.vendor_id_hostfully)
        logger.atInfo().log("fetching bookings for realty %s", realty.vendor_id_hostfully)
        val begin = clock.rightNow()
        val blob = http.get(
                "leads/?agencyUid=${agency.uid}&" +
                        "propertyUid=${realty.vendor_id_hostfully}&" +
                        "limit=100",
                credentials)
        val bookings = blob.asJsonArray.map { e ->
            HostfullyBooking(
                    details = gson.fromJson(e, HostfullyBookingDetails::class.java),
                    source = e)
        }
        logger.atInfo().log("fetched bookings for realty %s in %s ms", realty.vendor_id_hostfully,
                Duration.between(begin, clock.rightNow()).toMillis())
        return ImmutableList.copyOf(bookings)
    }
}
