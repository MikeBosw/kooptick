package com.kooptick.fick.hoom

import com.google.common.base.Strings
import com.kooptick.fick.bootstrap.Modules
import com.kooptick.fick.common.Env
import kotlinx.coroutines.runBlocking
import org.junit.Before
import org.junit.Test

var integration = Strings.nullToEmpty(System.getenv("integration")).isNotBlank()

class HoomClientTest {
    var hoom: HoomClient? = null

    @Before
    fun setUp() {
        if (!integration) {
            return
        }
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
        if (!integration) {
            return
        }
        runBlocking {
            hoom!!.getRealties()
        }
    }
}

fun main() {
    val tests = HoomClientTest()
    tests.setUp()
    tests.getRealties_success()
}