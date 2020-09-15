package com.kooptick.fick.hoom

import com.google.inject.AbstractModule
import com.google.inject.assistedinject.FactoryModuleBuilder

class HoomClientModule : AbstractModule() {
    override fun configure() {
        bind(HoomClientAdmin::class.java).to(HoomClientAdminImpl::class.java)
        install(
                FactoryModuleBuilder()
                        .implement(HoomClient::class.java, HoomClientImpl::class.java)
                        .build(HoomClient.Factory::class.java))
    }
}
