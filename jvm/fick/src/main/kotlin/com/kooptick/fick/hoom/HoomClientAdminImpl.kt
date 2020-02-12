package com.kooptick.fick.hoom

import com.google.common.collect.ImmutableSet
import com.google.gson.JsonParser
import com.kooptick.fick.auth.JwtInfo
import com.kooptick.fick.auth.JwtParser
import com.kooptick.fick.common.time.WallClock
import com.kooptick.fick.entity.User
import kotlinx.coroutines.GlobalScope
import kotlinx.coroutines.future.await
import kotlinx.coroutines.future.future
import java.io.IOException
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import java.time.Duration
import java.util.Optional
import java.util.concurrent.CompletableFuture
import javax.inject.Inject

private val FICK_PASSWORD = checkNotNull(System.getenv("SERVICE_ACCOUNT_PASSWORD_FICK"))

class HoomClientAdminImpl @Inject constructor(
        private val jwtParser: JwtParser,
        private val clock: WallClock,
        private val http: HttpClient
) : HoomClientAdmin {

    override suspend fun fetchUsers(hat: String): ImmutableSet<User> {
        val request = HttpRequest.newBuilder(URI.create(HoomConstants.HOOM_URL)
                .resolve("users/"))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer $hat")
                .GET()
                .build()
        val response = this.http.sendAsync(request, HttpResponse.BodyHandlers.ofString()).await()
        if (response.statusCode() >= 400) {
            throw IOException("could not fetch Fick access token")
        }
        val users = JsonParser().parse(response.body())
                .asJsonObject
                .get("results")
                .asJsonArray
                .map { e -> e.asJsonObject }
                .map { e ->
                    User.builder()
                            .id(e.get("id").asString)
                            .username(e.get("username").asString)
                            .build()
                }
        return ImmutableSet.copyOf(users)
    }

    override suspend fun fetchFreshFickHat(): String {
        val request = HttpRequest.newBuilder(URI.create(HoomConstants.HOOM_URL).resolve("token/"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(getAuthJson()))
                .build()
        val response = this.http.sendAsync(request, HttpResponse.BodyHandlers.ofString()).await()
        if (response.statusCode() >= 400) {
            throw IOException("could not fetch Fick access token: ${response.statusCode()}: " +
                    response.body())
        }
        return JsonParser().parse(response.body()).asJsonObject.get("access").asString
    }

    override fun fetchFreshFickHat4J(): CompletableFuture<String> {
        return GlobalScope.future { fetchFreshFickHat() }
    }

    private fun getAuthJson() =
            """{"username":"fick@kooptick.com","password":"$FICK_PASSWORD"}""".trimIndent()

    override fun ifFresh(hat: String?): Optional<String> {
        if (hat == null) {
            return Optional.empty()
        }
        if (Optional.ofNullable(hat)
                        .flatMap(jwtParser::decode)
                        .map(JwtInfo::expiration)
                        // 30 seconds in the future, the token would still be valid
                        .map(clock.rightNow().plus(Duration.ofSeconds(30))::isBefore)
                        // the orElse here refers to something in this chain returning null
                        .orElse(true)) {
            return Optional.empty()
        }
        return Optional.of(hat)
    }
}
