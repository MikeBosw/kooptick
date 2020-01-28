package com.kooptick.fick.entity

import com.google.gson.JsonElement
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

// TODO: unsolved problem: how do we store a timezone-free date and time?
val STAY_DATE_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss.S", Locale.US)
        .withZone(ZoneId.of("CST", ZoneId.SHORT_IDS))

fun parseStayDate(value: String): Instant {
    return Instant.from(STAY_DATE_FORMAT.parse(value))
}

fun parseCheckInDate(value: String): Instant {
    return Instant.from(STAY_DATE_FORMAT.parse("$value 11:00:00.0"))
}

fun parseCheckOutDate(value: String): Instant {
    return Instant.from(STAY_DATE_FORMAT.parse("$value 16:00:00.0"))
}

data class HostfullyCredentials(val apiKey: String)

data class HostfullyAgency(val uid: String, val name: String)

data class HostfullyRealtyDetails(
        val uid: String,
        val name: String,
        val cleaningFeeAmount: Float,
        val address1: String,
        val address2: String,
        val airBnBID: String
)

data class HostfullyRealty(
        val source: JsonElement,
        val details: HostfullyRealtyDetails
)

data class HostfullyBookingDetails(
        val uid: String,
        val quoteAmount: Double,
        val stayDetails: HostfullyBookingDates,
        val property: HostfullyPropertyDetails,
        val status: String,
        val checkInDate: String,
        val checkOutDate: String
)

data class HostfullyBookingDates(
        /** Format: 2020-08-01 16:00:00.0 */
        val arrivalDate: String?,
        /** Format: 2021-01-01 11:00:00.0 */
        val departureDate: String?
)

data class HostfullyPropertyDetails(
        val uid: String,
        val cleaningFeeAmount: Float
)

data class HostfullyBooking(
        val source: JsonElement,
        val details: HostfullyBookingDetails
)
