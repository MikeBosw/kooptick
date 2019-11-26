package com.kooptick.fick.hoom

import com.kooptick.fick.auth.JwtParser
import com.kooptick.fick.bootstrap.Modules
import com.kooptick.fick.common.Env
import kotlinx.coroutines.runBlocking
import org.junit.Before
import org.junit.Test

class HoomClientTest {
    var hoom: HoomClient? = null

    @Before
    fun setUp() {
        val injector = Modules.injector(Env.TEST)
        val admin = injector.getInstance(HoomClientAdmin::class.java)
        val users = runBlocking {
            val hat = admin.fetchFreshFickHat()
            admin.fetchUsers(hat)
        }
        val user = users.filterNot("fick@kooptick.com".toUpperCase()::equals).first()
        val factory = injector.getInstance(HoomClient.Factory::class.java)
        hoom = factory.create(user)
    }

    @Test
    fun getRealties_success() {
        runBlocking {
            hoom!!.getRealties()
        }
    }
}