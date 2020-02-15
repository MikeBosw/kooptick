package com.kooptick.fick.hostfully

import com.google.common.collect.Maps
import com.google.common.eventbus.EventBus
import com.google.common.eventbus.Subscribe
import com.google.common.flogger.FluentLogger
import com.kooptick.fick.entity.HoomBookingId
import com.kooptick.fick.entity.event.HoomBookingsFetchedOrStored
import com.kooptick.fick.entity.event.HostfullyBookingUnfucked
import java.util.concurrent.ConcurrentMap
import javax.inject.Inject
import javax.inject.Singleton

private data class HostfullyBookingIds(val leadId: String?, val orderId: String?)

@Singleton
class HostfullyBookingUnfuckerImpl @Inject private constructor(bus: EventBus) :
    HostfullyBookingUnfucker {

    private val logger = FluentLogger.forEnclosingClass()
    private val bookingById: ConcurrentMap<HoomBookingId, HostfullyBookingIds> =
            Maps.newConcurrentMap()

    init {
        bus.register(this)
    }

    override fun orderFor(booking: HoomBookingId): String? {
        return bookingById[booking]?.orderId
    }

    override fun leadFor(booking: HoomBookingId): String? {
        return bookingById[booking]?.leadId
    }

    @Subscribe
    fun on(event: HostfullyBookingUnfucked) {
        logger.atInfo().log("Hostfully booking unfucked: %s -> %s", event.lead.uid, event.order.uid)
        bookingById[event.bookingId] = HostfullyBookingIds(event.lead.uid, event.order.uid)
    }

    @Subscribe
    fun on(event: HoomBookingsFetchedOrStored) {
        val asIds = event.bookings.map {
            HoomBookingId(it.id!!) to HostfullyBookingIds(
                    leadId = it.importBlobHostfully?.lead?.uid,
                    orderId = it.importBlobHostfully?.order?.uid
            )
        }
        logger.atInfo().log(
                "%s Hoom bookings observed, %s of which are unfucked",
                asIds.size,
                asIds.filter { (_, ids) -> ids.leadId != null && ids.orderId != null }.size
        )
        bookingById.putAll(asIds)
    }
}
