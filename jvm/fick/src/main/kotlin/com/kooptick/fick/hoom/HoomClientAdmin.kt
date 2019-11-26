package com.kooptick.fick.hoom

import com.google.common.collect.ImmutableSet
import com.kooptick.fick.entity.User
import java.util.Optional

interface HoomClientAdmin {
    suspend fun fetchUsers(hat: String): ImmutableSet<User>
    suspend fun fetchFreshFickHat(): String
    fun ifFresh(hat: String?): Optional<String>
}
