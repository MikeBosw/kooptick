package com.kooptick.fick.hoom

import com.google.common.collect.ImmutableMap
import com.google.common.collect.ImmutableSet
import com.kooptick.fick.entity.HoomBooking
import com.kooptick.fick.entity.HoomRealty
import com.kooptick.fick.entity.User
import io.reactivex.rxjava3.core.Completable
import io.reactivex.rxjava3.core.Single

interface HoomClient {
    var user: User
    fun getRealties(): Single<ImmutableSet<HoomRealty>>
    fun updateRealties(realties: ImmutableSet<HoomRealty>): Completable
    fun createRealties(realties: ImmutableSet<HoomRealty>): Completable
    fun updateBookings(realties: ImmutableMap<HoomRealty, HoomBooking>): Completable

    interface Factory {
        fun create(user: User): HoomClient
    }
}