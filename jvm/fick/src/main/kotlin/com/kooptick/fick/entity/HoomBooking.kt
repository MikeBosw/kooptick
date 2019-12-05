package com.kooptick.fick.entity

import java.math.BigDecimal
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

val formatter: DateTimeFormatter = DateTimeFormatter.ISO_LOCAL_DATE
        .withLocale(Locale.US)
        .withZone(ZoneId.systemDefault())


fun HoomBooking.toJsonizable(): HoomBookingForJson {
    return HoomBookingForJson(id,
            start_at = formatter.format(startAt),
            end_at = formatter.format(endAt),
            revenue = BigDecimal.valueOf(revenue.cents.toLong()).divide(BigDecimal.valueOf(100)).toPlainString(),
            cleaning_fee = BigDecimal.valueOf(cleaningFee.cents.toLong()).divide(BigDecimal.valueOf(100)).toPlainString(),
            realty = realty?.id)
}

data class HoomBooking(val id: String?, val startAt: Instant, val endAt: Instant, val revenue: Cents, val cleaningFee: Cents, val realty: HoomRealty?)

data class HoomBookingForJson(val id: String?, val start_at: String, val end_at: String, val revenue: String, val cleaning_fee: String, val realty: String?)
