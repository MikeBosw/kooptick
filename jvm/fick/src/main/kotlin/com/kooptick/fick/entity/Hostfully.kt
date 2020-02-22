package com.kooptick.fick.entity

import com.google.gson.JsonElement
import java.math.BigDecimal
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale
import java.util.Optional

private const val AIRBNB_HOST_SERVICE_FEE = "Airbnb Host Service Fee"

fun HostfullyOrder.computePayout(): Cents {
    val toBigDecimal = { s: String -> s.replace(",", "").let(::BigDecimal) }
    return toBigDecimal(subTotal)
            .plus(toBigDecimal(cleaningFeeAmount))
            .plus(toBigDecimal(
                    // TODO: warn when a booking is missing an Airbnb fee
                    Optional.ofNullable(
                            orderFees.find(HostfullyOrderFee::isAirbnbFee)?.amount)
                            .orElse("0")))
            .multiply(BigDecimal.valueOf(100))
            .let { v ->
                Cents(v.toInt())
            }
}

fun HostfullyOrderFee.isAirbnbFee(): Boolean {
    val toLowerCaseNoSpaces = { s: String -> s.toLowerCase().replace(" ", "") }
    return toLowerCaseNoSpaces(AIRBNB_HOST_SERVICE_FEE) == toLowerCaseNoSpaces(name)
}

// TODO: unsolved problem: how do we store a timezone-free date and time? i.e., what is their TZ?
val STAY_DATE_FORMAT: DateTimeFormatter =
        DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss.S", Locale.US)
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

data class HostfullyLead(
        val uid: String,
        val quoteAmount: Double,
        val stayDetails: HostfullyLeadDates,
        val property: HostfullyPropertyDetails,
        val status: String,
        val checkInDate: String,
        val checkOutDate: String,
        val created: String?,
        val modified: String?
)

data class HostfullyLeadDates(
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
        val lead: HostfullyLead,
        val order: HostfullyOrder?,
        /** Not every lead has corresponding financial info in the land of Hostfully. */
        val knownToBeOrderless: Boolean
)

data class HostfullyOrder(
        /** "125.00" --- covered by the HostfullyPropertyDetails but for logging let's keep this */
        val cleaningFeeAmount: String,
        /** "0038cc82-b395-4c1a-b514-b767b70b1cd2" */
        val uid: String?,
        /** "446.00" */
        val subTotal: String,
        /** "446.00" --- I think we just need subTotal but for logging let's keep this */
        val baseAmount: String,
        val orderFees: List<HostfullyOrderFee>,
        val blob: JsonElement?
)

data class HostfullyOrderFee(
        /** "-17.13" */
        val amount: String,
        /** "Airbnb Host Service Fee" */
        val name: String
)