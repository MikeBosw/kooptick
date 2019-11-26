package com.kooptick.fick.hoom

import com.google.common.base.Preconditions.checkArgument
import com.google.common.collect.ImmutableMap
import com.google.common.collect.ImmutableSet
import com.google.common.collect.Maps
import com.google.gson.Gson
import com.google.gson.JsonElement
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
import com.kooptick.fick.hoom.HoomSharedState.hatByUser
import com.kooptick.fick.hoom.HoomSharedState.hatForFick
import java.io.IOException
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpRequest.BodyPublishers
import java.net.http.HttpResponse
import java.time.Duration
import java.util.Optional
import javax.inject.Inject
import kotlinx.coroutines.future.await

private object HoomConstants {
    val HOOM_URL = checkNotNull(System.getenv("HOOM_URL"))
    val HOOM_PASSWORD = checkNotNull(System.getenv("SERVICE_ACCOUNT_PASSWORD_FICK"))
}

private object HoomSharedState {
    /** The Hoom access token for Fick's service account. */
    @Volatile
    var hatForFick: String? = null
    /** The Hoom access tokens for various users. */
    val hatByUser = Maps.newConcurrentMap<User, String>()!!
}

class HoomClientImpl @Inject constructor(
    @Assisted override val user: User,
    private val http: HttpClient,
    private val jwtParser: JwtParser,
    private val clock: WallClock,
    private val gson: Gson
) : HoomClient {

    private fun ifFresh(hat: String?): Optional<String> {
        if (hat == null) {
            return Optional.empty()
        }
        if (Optional.ofNullable(hat)
                        .flatMap(jwtParser::decode)
                        .map(JwtInfo::expiration)
                        // 30 seconds in the future, the token would still be valid
                        .map(clock.rightNow().plus(Duration.ofSeconds(30))::isBefore)
                        .orElse(false)) {
            return Optional.empty()
        }
        return Optional.of(hat)
    }

    private suspend fun getOrRefreshFickHat(): String {
        val freshHat = ifFresh(hatForFick)
        if (freshHat.isPresent) {
            return freshHat.get()
        }
        val url = URI.create(HOOM_URL).resolve("token/")
        val request = HttpRequest.newBuilder(url)
                .header("Content-Type", "application/json")
                .POST(BodyPublishers.ofString("""
            {"username":"fick@kooptick.com","password":"$HOOM_PASSWORD"}
        """.trimIndent())).build()
        val response = this.http.sendAsync(request, HttpResponse.BodyHandlers.ofString()).await()
        val newToken = JsonParser().parse(response.body()).asJsonObject.get("access").asString
        hatForFick = newToken
        return newToken
    }

    private suspend fun getOrRefreshUserHat(): String {
        val freshHat = ifFresh(hatByUser[user])
        if (freshHat.isPresent) {
            return freshHat.get()
        }
        val body = """ "target_user_id": "${user.id()}" """
        return post(hoom("token-of/", asFick = true), body).asJsonObject.get("access").asString
    }

    private suspend fun hoom(uri: String, asFick: Boolean = false): HttpRequest.Builder {
        checkArgument(!uri.startsWith("/") &&
                ((!uri.contains("?") && uri.endsWith("/")) ||
                        uri.substring(0, uri.indexOf('?')).endsWith("/")))
        val hat: String = if (asFick) {
            getOrRefreshFickHat()
        } else {
            getOrRefreshUserHat()
        }
        return HttpRequest.newBuilder(URI.create(HOOM_URL).resolve(uri))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer $hat")
    }

    private suspend fun post(request: HttpRequest.Builder, body: String): JsonElement {
        val response =
                http.sendAsync(
                        request.POST(BodyPublishers.ofString(body)).build(),
                        HttpResponse.BodyHandlers.ofString())
                        .await()
        if (response.statusCode() >= 400) {
            throw IOException("could not fetch realties")
        }
        return JsonParser().parse(response.body())
    }

    private suspend fun get(request: HttpRequest.Builder): JsonElement {
        val response =
                http.sendAsync(request.GET().build(), HttpResponse.BodyHandlers.ofString())
                        .await()
        if (response.statusCode() >= 400) {
            throw IOException("could not fetch realties")
        }
        return JsonParser().parse(response.body())
    }

    override suspend fun getRealties(): ImmutableSet<HoomRealty> {
        val realties = get(hoom("realties/")).asJsonObject.get("results").asJsonArray
        return ImmutableSet.copyOf(realties.map { r -> gson.fromJson(r, HoomRealty::class.java) })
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
