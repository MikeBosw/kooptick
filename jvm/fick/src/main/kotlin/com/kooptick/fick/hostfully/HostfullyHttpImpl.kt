package com.kooptick.fick.hostfully

import com.google.common.base.Preconditions
import com.google.common.collect.Maps
import com.google.common.flogger.FluentLogger
import com.google.gson.JsonElement
import com.google.gson.JsonObject
import com.google.gson.JsonParser
import com.google.gson.JsonPrimitive
import com.kooptick.fick.common.Env
import com.kooptick.fick.common.thread.RateLimit
import com.kooptick.fick.common.time.WallClock
import com.kooptick.fick.entity.HostfullyCredentials
import kotlinx.coroutines.future.await
import kotlinx.coroutines.time.delay
import java.io.IOException
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import java.nio.file.Files
import java.nio.file.Paths
import java.time.Duration
import java.util.concurrent.ConcurrentMap
import java.util.concurrent.Executors
import javax.inject.Inject
import javax.inject.Singleton

private val HOSTFULLY_URI = URI.create("https://api.orbirental.com/v1/")

@Singleton
class HostfullyHttpImpl @Inject private constructor(
        private val http: HttpClient,
        private val rateLimitFactory: RateLimit.Factory,
        private val clock: WallClock,
        private val env: Env
) : HostfullyHttp {

    private val logger = FluentLogger.forEnclosingClass()

    private val recordingExecutor = Executors.newSingleThreadExecutor { r ->
        val thread = Thread(r, "hostfully-recorder-thread")
        thread.isDaemon = true
        thread
    }

    private val rateLimitByCredentials: ConcurrentMap<HostfullyCredentials, RateLimit> =
            Maps.newConcurrentMap()

    override suspend fun get(uri: String, credentials: HostfullyCredentials): JsonElement {
        Preconditions.checkArgument(!uri.startsWith("/") &&
                ((!uri.contains("?") && uri.endsWith("/")) ||
                        uri.substring(0, uri.indexOf('?')).endsWith("/")))
        val rateLimit = rateLimitByCredentials.computeIfAbsent(credentials) {
            // the actual rate limit is 1,000, but if they think we're above, we have to wait an hr!
            // adding some fudge factor here in case they're buggy / unjust.
            // rate limiting within a single process like this is completely non-scalable.
            rateLimitFactory.create(Duration.ofHours(1), 975)
        }
        while (!rateLimit.acquirePermission()) {
            delay(Duration.ofSeconds(1))
        }
        val response =
                http.sendAsync(
                        HttpRequest.newBuilder(HOSTFULLY_URI.resolve(uri))
                                .header("X-ORBIRENTAL-APIKEY", credentials.apiKey)
                                .GET()
                                .build(),
                        HttpResponse.BodyHandlers.ofString()
                ).await()
        if (response.statusCode() >= 400) {
            logger.atFine().log("failed GET of $uri: ${response.body()}")
            throw IOException("failed GET of $uri: ${response.statusCode()}")
        }
        val json = JsonParser().parse(response.body())
        record(uri, json)
        return json
    }

    private fun record(url: String, json: JsonElement) {
        val recordingDirAsString = HostfullyFlagz.HOSTFULLY_RECORDING_DIR.get()
        if (recordingDirAsString.isEmpty()) {
            return
        }
        if (env != Env.PROD) {
            return
        }
        recordingExecutor.submit {
            val dir = Paths.get(recordingDirAsString)
            dir.toFile().mkdirs()
            val file = dir.resolve(
                    "${clock.rightNow().epochSecond * 1000}.${clock.rightNow().nano / 1000}.json")
            Files.createFile(file)
            val jsonWithUrl = JsonObject()
            jsonWithUrl.add("uri", JsonPrimitive(url))
            jsonWithUrl.add("response", json)
            file.toFile().writeText(jsonWithUrl.toString())
        }
    }
}