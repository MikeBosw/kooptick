package com.kooptick.fick.service.importer.hostfully

import com.kooptick.fick.common.time.WallClock
import com.kooptick.fick.entity.HoomBooking
import com.kooptick.fick.entity.HostfullyIntegration
import com.kooptick.fick.entity.User

fun comparePriority(clock: WallClock, b1: HoomBooking, b2: HoomBooking): Int {
    return if (b1.startAt >= clock.rightNow() && b2.startAt < clock.rightNow()) {
        // anything in the future should be fetched after anything in the past
        1
    } else if (b2.startAt >= clock.rightNow() && b1.startAt < clock.rightNow()) {
        // anything in the future should be fetched after anything in the past
        -1
    } else if (b1.startAt >= clock.rightNow() && b2.startAt >= clock.rightNow()) {
        // when both things are in the future, the earlier one should be fetched first
        b1.startAt.compareTo(b2.startAt)
    } else {
        // when neither thing is in the future, the later one should be fetched first
        b2.startAt.compareTo(b1.startAt)
    }
}

interface HostfullyImporter {
    suspend fun runImport(user: User, integration: HostfullyIntegration)
}