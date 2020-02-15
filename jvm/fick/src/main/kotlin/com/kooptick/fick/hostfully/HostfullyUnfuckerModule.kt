package com.kooptick.fick.hostfully

import com.google.inject.AbstractModule

class HostfullyUnfuckerModule : AbstractModule() {
    override fun configure() {
        bind(HostfullyBookingUnfucker::class.java).to(HostfullyBookingUnfuckerImpl::class.java)
    }
}
