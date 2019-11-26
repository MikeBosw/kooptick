package com.kooptick.fick.hoom

import com.google.common.base.Preconditions.checkArgument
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
import java.io.IOException
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import java.time.Duration
import javax.inject.Inject
import kotlinx.coroutines.future.await

private object HoomConstants {
    val HOOM_URL = checkNotNull(System.getenv("HOOM_URL"))
    val HOOM_PASSWORD = checkNotNull(System.getenv("SERVICE_ACCOUNT_PASSWORD_FICK"))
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

    private suspend fun getOrRefreshAccessToken(): String {
        val token = hoomAccessToken
        if (token != null) {
            val tokenIsFresh = jwtParser.decode(token)
                    .map(JwtInfo::expiration)
                    // 30 seconds in the future, the token would still be valid
                    .map(clock.rightNow().plus(Duration.ofSeconds(30))::isBefore)
                    .orElse(false)
            if (tokenIsFresh) {
                return token
            }
        }
        val url = URI.create(HOOM_URL).resolve("token/")
        val request = HttpRequest.newBuilder(url)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString("""
            {"username":"fick@kooptick.com","password":"$HOOM_PASSWORD"}
        """.trimIndent())).build()
        val response = this.http.sendAsync(request, HttpResponse.BodyHandlers.ofString()).await()
        val newToken = JsonParser().parse(response.body()).asJsonObject.get("access").asString
        hoomAccessToken = newToken
        return newToken
    }

    private suspend inline fun hoom(uri: String): HttpRequest.Builder {
        checkArgument(!uri.startsWith("/") &&
                ((!uri.contains("?") && uri.endsWith("/")) ||
                        uri.substring(0, uri.indexOf('?')).endsWith("/")))
        return HttpRequest.newBuilder(URI.create(HOOM_URL).resolve(uri))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer ${getOrRefreshAccessToken()}")
    }

    override suspend fun getRealties(): ImmutableSet<HoomRealty> {
        val request = hoom("realties/?user_id=${user.id()}").GET().build()
        val response = http.sendAsync(request, HttpResponse.BodyHandlers.ofString()).await()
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
