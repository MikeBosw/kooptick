package com.kooptick.fick.scheduler

import com.google.inject.AbstractModule

class IntegrationSchedulerModule: AbstractModule() {
    override fun configure() {
        bind(IntegrationScheduler::class.java).to(IntegrationSchedulerImpl::class.java)
    }
}