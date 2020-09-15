package com.kooptick.fick.entity

import java.time.Instant

fun HoomRealty.toStub(user: String): HoomRealtyStub {
    return HoomRealtyStub(
            name = name,
            address = address,
            user = user,
            vendor_id_hostfully = vendor_id_hostfully,
            last_booking_import=last_booking_import?.let(HOOM_TIMESTAMP_FORMAT::format))
}

fun HoomRealtyStub.toRealty(id: String): HoomRealty {
    return HoomRealty(
            id = id,
            name = name,
            address = address,
            vendor_id_hostfully = vendor_id_hostfully,
            last_booking_import=last_booking_import?.let(HOOM_TIMESTAMP_FORMAT::parse)?.let(Instant::from))
}

fun HoomRealtyJson.toRealty(): HoomRealty {
    return HoomRealty (
            id = id,
            name = name,
            address = address,
            vendor_id_hostfully = vendor_id_hostfully,
            last_booking_import = last_booking_import?.
                    let(HOOM_TIMESTAMP_FORMAT::parse)?.
                    let(Instant::from)
    )
}

data class HoomRealty(
        val id: String, val name: String, val address: String, val vendor_id_hostfully: String?,
        val last_booking_import: Instant?)

data class HoomRealtyJson(
        val id: String, val name: String, val address: String, val vendor_id_hostfully: String?,
        val last_booking_import: String?)

data class HoomRealtyStub(
        val name: String, val address: String, val user: String?, val vendor_id_hostfully: String?,
        val last_booking_import: String?)