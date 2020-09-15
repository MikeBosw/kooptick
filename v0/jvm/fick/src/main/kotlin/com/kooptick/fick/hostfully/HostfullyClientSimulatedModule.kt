package com.kooptick.fick.hostfully

import com.google.inject.AbstractModule

class HostfullyClientSimulatedModule : AbstractModule() {
    override fun configure() {
        bind(HostfullyClient::class.java).to(HostfullyClientImpl::class.java)
        bind(HostfullyHttp::class.java).to(HostfullyHttpSimulatedImpl::class.java)
    }
}
