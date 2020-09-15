package com.kooptick.fick.service.importer.hostfully

import com.google.inject.AbstractModule

class HostfullyImporterModule : AbstractModule() {
    override fun configure() {
        bind(HostfullyImporter::class.java).to(HostfullyImporterImpl::class.java)
        bind(HostfullyImporterService::class.java)
    }
}
