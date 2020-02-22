package com.kooptick.fick.hostfully

import com.google.common.collect.ImmutableList
import com.google.common.collect.ImmutableSet
import com.google.common.flogger.FluentLogger
import com.google.gson.Gson
import com.google.gson.reflect.TypeToken
import com.kooptick.fick.bootstrap.Flags
import com.kooptick.fick.bootstrap.Modules
import com.kooptick.fick.common.Env
import com.kooptick.fick.common.time.WallClock
import com.kooptick.fick.entity.HoomBookingId
import com.kooptick.fick.entity.HoomRealty
import com.kooptick.fick.entity.HostfullyAgency
import com.kooptick.fick.entity.HostfullyBooking
import com.kooptick.fick.entity.HostfullyCredentials
import com.kooptick.fick.entity.HostfullyLead
import com.kooptick.fick.entity.HostfullyOrder
import com.kooptick.fick.entity.HostfullyRealty
import com.kooptick.fick.entity.HostfullyRealtyDetails
import com.kooptick.fick.entity.parseCheckInDate
import java.time.Duration
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.coroutines.GlobalScope
import kotlinx.coroutines.future.future

@Singleton
class HostfullyClientImpl @Inject private constructor(
    private val gson: Gson,
    private val http: HostfullyHttp,
    private val clock: WallClock
) : HostfullyClient {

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

    override suspend fun getLeads(
        agency: HostfullyAgency,
        realty: HoomRealty,
        credentials: HostfullyCredentials
    ):
            ImmutableList<HostfullyLead> {
        checkNotNull(realty.vendor_id_hostfully)
        logger.atInfo().log("fetching bookings for realty %s", realty.vendor_id_hostfully)
        val begin = clock.rightNow()
        val blob = http.get(
                "leads/?agencyUid=${agency.uid}&" +
                        "propertyUid=${realty.vendor_id_hostfully}&" +
                        "limit=1000",
                credentials)
        val bookings = blob.asJsonArray.map { e ->
            gson.fromJson(e, HostfullyLead::class.java)
        }
        logger.atInfo().log("fetched bookings for realty %s in %s ms", realty.vendor_id_hostfully,
                Duration.between(begin, clock.rightNow()).toMillis())
        return ImmutableList.copyOf(bookings)
    }

    override suspend fun getOrder(
        bookingId: HoomBookingId,
        booking: HostfullyBooking,
        credentials: HostfullyCredentials
    ):
            HostfullyOrder? {
        val begin = clock.rightNow()
        val blob = try {
            http.get(
                    "orders/${booking.lead.uid}",
                    credentials,
                    // Hostfully uses this status code when there's no financial info for a booking
                    ImmutableSet.of(409))
        } catch (e: HostfullyHttpException) {
            if (e.status == 409 && e.text.contains("Order not found")) {
                return null
            }
            throw e
        }
        val order = blob.let {
            gson.fromJson(it, HostfullyOrder::class.java).copy(blob = it)
        }
        if (order.uid == null) {
            val loggerAt: FluentLogger.Api
            if (parseCheckInDate(booking.lead.checkInDate).isAfter(clock.rightNow().minus(Duration.ofDays(60)))) {
                loggerAt = logger.atWarning()
            } else {
                loggerAt = logger.atInfo()
            }
            loggerAt.log("the Hostfully order for lead %s has no UID: %s", booking.lead.uid, order)
        }
        logger.atFine().log("fetched order for booking %s in %s ms", booking.lead.uid,
                Duration.between(begin, clock.rightNow()).toMillis())
        return order
    }

    override suspend fun getOrders(
        agency: HostfullyAgency,
        realty: HoomRealty,
        credentials: HostfullyCredentials
    ):
            ImmutableList<HostfullyOrder> {
        checkNotNull(realty.vendor_id_hostfully)
        logger.atInfo().log("fetching orders for realty %s", realty.vendor_id_hostfully)
        val begin = clock.rightNow()
        val blob = http.get(
                "orders/?propertyUid=${realty.vendor_id_hostfully}&" +
                        "limit=1000",
                credentials)
        blob.asJsonArray.filter{
            !it.asJsonObject.has("uid")
        }.let {
            if (it.isNotEmpty()) {
                logger.atInfo().log("these Hostfully orders have no UID: %s", it)
            }
        }
        val orders = blob.asJsonArray.map {
            gson.fromJson(it, HostfullyOrder::class.java).copy(blob = it)
        }
        logger.atInfo().log("fetched orders for realty %s in %s ms", realty.vendor_id_hostfully,
                Duration.between(begin, clock.rightNow()).toMillis())
        return ImmutableList.copyOf(orders)
    }
}

fun main(args: Array<String>) {
    GlobalScope.future {
        Flags.initFlagz(args)
        val injector = Modules.injector(Env.DEV)
        val gson = injector.getInstance(Gson::class.java)
        val lead = gson.fromJson(
                "",
                HostfullyLead::class.java
        )
        val hostfully = injector.getInstance(HostfullyClientImpl::class.java)
        val order = hostfully.getOrder(
                HoomBookingId("some booking id"),
                HostfullyBooking(lead, null, false),
                HostfullyCredentials(apiKey = ""))
        println(order)
    }.get()
}
