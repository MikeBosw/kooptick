package com.kooptick.fick.entity

import java.math.BigDecimal
import java.time.Instant


fun HoomBooking.toJsonizable(): HoomBookingForJson {
    return HoomBookingForJson(id,
            start_at = HOOM_TIMESTAMP_FORMAT.format(startAt),
            end_at = HOOM_TIMESTAMP_FORMAT.format(endAt),
            revenue = BigDecimal.valueOf(revenue.cents.toLong()).divide(BigDecimal.valueOf(100)).toPlainString(),
            cleaning_fee = BigDecimal.valueOf(cleaningFee.cents.toLong()).divide(BigDecimal.valueOf(100)).toPlainString(),
            realty = realty?.id,
            vendor_id_hostfully = vendorIdHostfully)
}

data class HoomBooking(
        val id: String?,
        val startAt: Instant,
        val endAt: Instant,
        val revenue: Cents,
        val cleaningFee: Cents,
        val realty: HoomRealty?,
        val vendorIdHostfully: String?
)

data class HoomBookingForJson(
        val id: String?,
        val start_at: String,
        val end_at: String,
        val revenue: String,
        val cleaning_fee: String,
        val realty: String?,
        val vendor_id_hostfully: String?
)
