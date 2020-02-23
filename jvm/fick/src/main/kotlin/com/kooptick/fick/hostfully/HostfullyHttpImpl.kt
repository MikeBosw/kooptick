package com.kooptick.fick.hostfully

import com.google.common.base.Preconditions.checkArgument
import com.google.common.collect.Maps
import com.google.common.flogger.FluentLogger
import com.google.gson.JsonElement
import com.google.gson.JsonObject
import com.google.gson.JsonParser
import com.google.gson.JsonPrimitive
import com.kooptick.fick.common.Env
import com.kooptick.fick.common.thread.RateLimit
import com.kooptick.fick.entity.HostfullyCredentials
import java.io.IOException
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import java.nio.file.Files
import java.nio.file.Paths
import java.security.MessageDigest
import java.time.Duration
import java.util.Base64
import java.util.concurrent.ConcurrentMap
import java.util.concurrent.Executors
import javax.inject.Inject
import javax.inject.Singleton
import kotlin.text.Charsets.UTF_8
import kotlinx.coroutines.future.await
import kotlinx.coroutines.sync.Semaphore
import kotlinx.coroutines.time.delay

private val HOSTFULLY_URI = URI.create("https://api.hostfully.com/v1/")
private val HOSTFULLY_API_KEY_HTTP_HEADER = "X-HOSTFULLY-APIKEY"
private val HOSTFULLY_REQUESTS_REMAINING_HTTP_HEADER = "x-ratelimit-remaining"

@Singleton
class HostfullyHttpImpl @Inject private constructor(
    private val http: HttpClient,
    private val rateLimitFactory: RateLimit.Factory,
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

    private val rateLimitForOrderByCredentials: ConcurrentMap<HostfullyCredentials, RateLimit> =
            Maps.newConcurrentMap()

    private val connectionPermits = Semaphore(6)

    override suspend fun get(uri: String, credentials: HostfullyCredentials,
                             okStatuses: Set<Int>): JsonElement {
        checkArgument(!uri.startsWith("/") &&
                (!uri.contains("?") || uri.substring(0, uri.indexOf('?')).endsWith("/")))
        connectionPermits.acquire()
        try {
            val rateLimit = rateLimitByCredentials.computeIfAbsent(credentials) {
                // the actual rate limit is 1,000, but if they think we're above... blocked for 1h!
                // adding some fudge factor here in case they're buggy / unjust.
                // rate limiting within a single process like this is completely non-scalable.
                rateLimitFactory.create(Duration.ofHours(1), 975)
            }
            while (!rateLimit.acquirePermission()) {
                delay(Duration.ofSeconds(1))
            }
            val rateLimitForOrder = rateLimitForOrderByCredentials.computeIfAbsent(credentials) {
                // we send a million of these
                rateLimitFactory.create(Duration.ofSeconds(4), 1)
            }
            if (uri.startsWith("orders/") && uri != "orders/") {
                while (!rateLimitForOrder.acquirePermission()) {
                    delay(Duration.ofMillis(250))
                }
            }
            val url = HOSTFULLY_URI.resolve(uri)
            logger.atInfo().log("Hostfully HTTP GET: %s", url)
            val response =
                    http.sendAsync(
                            HttpRequest.newBuilder(url)
                                    .timeout(Duration.ofMinutes(5))
                                    .header(HOSTFULLY_API_KEY_HTTP_HEADER, credentials.apiKey)
                                    .GET()
                                    .build(),
                            HttpResponse.BodyHandlers.ofString()
                    ).await()
            if (response.statusCode() == 403) {
                throw HostfullyHttpApiKeyException(detail=response.body())
            }
            if (response.statusCode() >= 400) {
                if (!okStatuses.contains(response.statusCode())) {
                    logger.atSevere().log("failed GET of $url; body: %s", response.body())
                    logger.atSevere().log("failed GET of $url; headers: %s", response.headers())
                }
                throw HostfullyHttpException(
                        message="failed GET of $uri: ${response.statusCode()}",
                        status=response.statusCode(),
                        text=response.body());
            }
            logger.atInfo().log("hostfully rate limit remaining for credentials with hash %s: %s",
                    credentials.apiKey.hashCode(),
                    response.headers().allValues(HOSTFULLY_REQUESTS_REMAINING_HTTP_HEADER))
            try {
                val remainingRequestsStr =
                        response.headers().firstValue(HOSTFULLY_REQUESTS_REMAINING_HTTP_HEADER)
                if (remainingRequestsStr.isPresent) {
                    val remainingRequests = Integer.parseInt(remainingRequestsStr.get())
                    if (remainingRequests <= 25) {
                        logger.atWarning().log("Hostfully says we're down to %s requests. " +
                                "Consuming all of the rate limiter's permits.", remainingRequests)
                        rateLimit.consumeMax()
                    }
                }
            } catch (e: Exception) {
                logger.atSevere().withCause(e).log(
                        "could not determine remaining Hostfully quota")
            }
            val json = JsonParser().parse(response.body())
            record(uri, json)
            return json
        } finally {
            connectionPermits.release()
        }
    }

    private fun record(url: String, json: JsonElement) {
        val recordingDirAsString = HostfullyFlagz.HOSTFULLY_RECORDING_DIR.get()
        if (recordingDirAsString.isEmpty()) {
            return
        }
        if (env != Env.DEV && env != Env.TEST) {
            return
        }
        recordingExecutor.submit {
            val dir = Paths.get(recordingDirAsString)
            dir.toFile().mkdirs()
            val name = String(
                    Base64.getUrlEncoder().encode(
                            MessageDigest.getInstance("SHA-256").digest(url.toByteArray(UTF_8))),
                    UTF_8)
            logger.atFine().log("recorded Hostfully response for %s to %s.json", url, name)
            val file = dir.resolve("$name.json")
            Files.createFile(file)
            val jsonWithUrl = JsonObject()
            jsonWithUrl.add("uri", JsonPrimitive(url))
            jsonWithUrl.add("response", json)
            file.toFile().writeText(jsonWithUrl.toString())
        }
    }
}
