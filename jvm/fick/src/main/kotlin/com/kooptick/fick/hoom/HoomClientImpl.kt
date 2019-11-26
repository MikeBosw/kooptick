package com.kooptick.fick.hoom

import com.google.common.collect.ImmutableMap
import com.google.common.collect.ImmutableSet
import com.google.gson.Gson
import com.google.gson.JsonParser
import com.google.inject.assistedinject.Assisted
import com.kooptick.fick.auth.JwtInfo
import com.kooptick.fick.auth.JwtParser
import com.kooptick.fick.common.time.WallClock
import com.kooptick.fick.entity.HoomBooking
import com.kooptick.fick.entity.HoomRealty
import com.kooptick.fick.entity.User
import com.kooptick.fick.hoom.HoomConstants.HOOM_PASSWORD
import com.kooptick.fick.hoom.HoomConstants.HOOM_URL
import kotlinx.coroutines.future.await
import java.io.IOException
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import java.time.Duration
import java.util.Optional
import javax.inject.Inject

object HoomConstants {
    val HOOM_URL = Optional.ofNullable(System.getenv("HOOM_URL")).orElseThrow()!!
    val HOOM_PASSWORD = Optional.ofNullable(System.getenv("SERVICE_ACCOUNT_PASSWORD_FICK")).orElseThrow()!!
}

class HoomClientImpl @Inject constructor(
        @Assisted override val user: User,
        private val http: HttpClient,
        private val jwtParser: JwtParser,
        private val clock: WallClock,
        private val gson: Gson
) : HoomClient {

    @Volatile
    private var hoomAccessToken: String? = null

    private suspend fun refreshAccessToken(): String {
        val token = hoomAccessToken
        if (token != null) {
            val tokenIsFresh = jwtParser.decode(token).map(JwtInfo::expiration).map { t -> clock.rightNow().plus(Duration.ofSeconds(30)).isBefore(t) }.orElse(false)
            if (tokenIsFresh) {
                return token
            }
        }
        val url = URI.create(HOOM_URL).resolve("token/")
        val request = HttpRequest.newBuilder(url).header("Content-Type", "application/json").POST(HttpRequest.BodyPublishers.ofString("""
            {"username":"fick@kooptick.com","password":"$HOOM_PASSWORD"}
        """.trimIndent())).build()
        val response = this.http.sendAsync(request, HttpResponse.BodyHandlers.ofString()).await()
        val newToken = JsonParser().parse(response.body()).asJsonObject.get("access").asString
        hoomAccessToken = newToken
        return newToken
    }

    override suspend fun getRealties(): ImmutableSet<HoomRealty> {
        val jwt = refreshAccessToken()
        val url = URI.create(HOOM_URL).resolve("realties/")
        val request = HttpRequest.newBuilder(url).header("Content-Type", "application/json").header("Authorization", "Bearer $jwt").GET().build()
        val response = this.http.sendAsync(request, HttpResponse.BodyHandlers.ofString()).await()
        if (response.statusCode() >= 400) {
            throw IOException("could not fetch realties")
        }
        val results = JsonParser().parse(response.body()).asJsonObject.get("results").asJsonArray
        return ImmutableSet.copyOf(results.map { r -> gson.fromJson(r, HoomRealty::class.java) })
    }

    override suspend fun updateRealties(realties: ImmutableSet<HoomRealty>) {
        throw UnsupportedOperationException("not implemented")
    }

    override suspend fun createRealties(realties: ImmutableSet<HoomRealty>) {
        throw UnsupportedOperationException("not implemented")
    }

    override suspend fun updateBookings(realties: ImmutableMap<HoomRealty, HoomBooking>) {
        throw UnsupportedOperationException("not implemented")
    }
}
