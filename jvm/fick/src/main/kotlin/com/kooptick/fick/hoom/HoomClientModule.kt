package com.kooptick.fick.hoom

import com.google.inject.AbstractModule

class HoomClientModule : AbstractModule() {
    override fun configure() {
        bind(HoomClient.Factory::class.java).to(HoomClientImplFake.Factory::class.java)
    }
}