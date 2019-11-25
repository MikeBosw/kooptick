package com.kooptick.fick.hoom

import com.google.common.collect.ImmutableMap
import com.google.common.collect.ImmutableSet
import com.kooptick.fick.entity.HoomBooking
import com.kooptick.fick.entity.HoomRealty
import com.kooptick.fick.entity.User
import io.reactivex.rxjava3.core.Completable
import io.reactivex.rxjava3.core.Single
import javax.inject.Singleton

class HoomClientImplFake(override var user: User) : HoomClient {

    override fun getRealties(): Single<ImmutableSet<HoomRealty>> {
        return Single.just(ImmutableSet.of())
    }

    override fun updateRealties(realties: ImmutableSet<HoomRealty>): Completable {
        return Completable.complete()
    }

    override fun createRealties(realties: ImmutableSet<HoomRealty>): Completable {
        return Completable.complete()
    }

    override fun updateBookings(realties: ImmutableMap<HoomRealty, HoomBooking>): Completable {
        return Completable.complete()
    }

    @Singleton
    class Factory : HoomClient.Factory {
        override fun create(user: User): HoomClient {
            return HoomClientImplFake(user)
        }

    }
}