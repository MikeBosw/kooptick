package com.kooptick.fick.hostfully

import com.google.inject.AbstractModule

class HostfullyClientModule : AbstractModule() {
    override fun configure() {
        bind(HostfullyClient::class.java).to(HostfullyClientImpl::class.java)
    }
}
