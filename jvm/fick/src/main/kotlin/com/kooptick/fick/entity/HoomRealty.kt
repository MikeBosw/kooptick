package com.kooptick.fick.entity

fun HoomRealty.toStub(user: String): HoomRealtyStub {
    return HoomRealtyStub(name = name, address = address, user = user)
}

data class HoomRealty(
        val id: String, val name: String, val address: String, val vendor_id_hostfully: String)
