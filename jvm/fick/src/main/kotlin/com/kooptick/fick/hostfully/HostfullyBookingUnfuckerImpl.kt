package com.kooptick.fick.hostfully

import com.google.common.eventbus.EventBus
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class HostfullyBookingUnfuckerImpl @Inject private constructor(bus: EventBus)
    : HostfullyBookingUnfucker {

    init {
        bus.register(this)
    }

    override fun leadForOrder(orderId: String): String? {
        TODO("not implemented") //To change body of created functions use File | Settings | File Templates.
    }

    override fun orderForLead(leadId: String): String? {
        TODO("not implemented") //To change body of created functions use File | Settings | File Templates.
    }
}