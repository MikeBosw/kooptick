package com.kooptick.fick.entity

import com.google.common.base.Preconditions.checkArgument
import java.math.BigDecimal
import java.time.Instant


fun HoomBooking.toJsonizable(): HoomBookingForJson {
    return HoomBookingForJson(id,
            start_at = HOOM_TIMESTAMP_FORMAT.format(startAt),
            end_at = HOOM_TIMESTAMP_FORMAT.format(endAt),
            revenue = revenue?.let {r ->
                BigDecimal.valueOf(r.cents.toLong()).divide(BigDecimal.valueOf(100)).toPlainString()
            },
            cleaning_fee = cleaningFee?.let {f ->
                BigDecimal.valueOf(f.cents.toLong()).divide(BigDecimal.valueOf(100)).toPlainString()
            },
            realty = realty?.id,
            vendor_id_hostfully = vendorIdHostfully,
            import_blob_hostfully = importBlobHostfully)
}

fun HoomBookingForJson.toStandard(realty: HoomRealty): HoomBooking {
    checkArgument(realty.id == this.realty, "wrong realty id: wanted %s, got %s", id, realty)
    return HoomBooking(id,
            startAt = Instant.from(HOOM_TIMESTAMP_FORMAT.parse(start_at)),
            endAt = Instant.from(HOOM_TIMESTAMP_FORMAT.parse(end_at)),
            revenue = revenue?.let{r ->
                Cents(BigDecimal(r).multiply(BigDecimal.valueOf(100)).toInt())
            },
            cleaningFee = cleaning_fee?.let{f ->
                Cents(BigDecimal(f).multiply(BigDecimal.valueOf(100)).toInt())
            },
            realty = realty,
            vendorIdHostfully = vendor_id_hostfully,
            importBlobHostfully = import_blob_hostfully)
}

data class HoomBooking(
        val id: String?,
        val startAt: Instant,
        val endAt: Instant,
        val revenue: Cents?,
        val cleaningFee: Cents?,
        val realty: HoomRealty?,
        val vendorIdHostfully: String,
        val importBlobHostfully: HostfullyBooking?
)

data class HoomBookingId(val id: String)

data class HoomBookingForJson(
        val id: String?,
        val start_at: String,
        val end_at: String,
        val revenue: String?,
        val cleaning_fee: String?,
        val realty: String?,
        val vendor_id_hostfully: String,
        val import_blob_hostfully: HostfullyBooking?
)
