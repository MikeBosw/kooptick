package com.kooptick.fick.entity

fun HoomRealty.toStub(user: String): HoomRealtyStub {
    return HoomRealtyStub(
            name = name,
            address = address,
            user = user,
            vendor_id_hostfully = vendor_id_hostfully)
}

data class HoomRealty(
        val id: String, val name: String, val address: String, val vendor_id_hostfully: String)
