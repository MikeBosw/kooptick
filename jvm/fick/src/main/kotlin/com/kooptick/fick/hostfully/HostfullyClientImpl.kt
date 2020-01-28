package com.kooptick.fick.hostfully

import com.google.common.base.Preconditions.checkArgument
import com.google.common.collect.ImmutableList
import com.google.common.collect.ImmutableSet
import com.google.common.collect.Maps
import com.google.common.flogger.FluentLogger
import com.google.gson.Gson
import com.google.gson.JsonElement
import com.google.gson.JsonObject
import com.google.gson.JsonParser
import com.google.gson.JsonPrimitive
import com.google.gson.reflect.TypeToken
import com.kooptick.fick.common.Env
import com.kooptick.fick.common.thread.RateLimit
import com.kooptick.fick.common.time.WallClock
import com.kooptick.fick.entity.HoomRealty
import com.kooptick.fick.entity.HostfullyAgency
import com.kooptick.fick.entity.HostfullyBooking
import com.kooptick.fick.entity.HostfullyBookingDetails
import com.kooptick.fick.entity.HostfullyCredentials
import com.kooptick.fick.entity.HostfullyRealty
import com.kooptick.fick.entity.HostfullyRealtyDetails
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
import kotlinx.coroutines.future.await
import kotlinx.coroutines.time.delay
import org.flagz.FlagInfo

private val HOSTFULLY_URI = URI.create("https://api.orbirental.com/v1/")

@Singleton
class HostfullyClientImpl @Inject private constructor(
    private val http: HttpClient,
    private val gson: Gson,
    private val rateLimitFactory: RateLimit.Factory,
    private val env: Env,
    private val clock: WallClock
): HostfullyClient {

    private val logger = FluentLogger.forEnclosingClass()
    @FlagInfo(name = "hostfully_recording_dir",
            help = "The path to a directory where responses from Hostfully should be recorded.")
    private val rateLimitByCredentials: ConcurrentMap<HostfullyCredentials, RateLimit> =
            Maps.newConcurrentMap()
    private val recordingExecutor = Executors.newSingleThreadExecutor { r ->
        val thread = Thread(r, "hostfully-recorder-thread")
        thread.isDaemon = true
        thread
    }

    override suspend fun getAgencies(credentials: HostfullyCredentials):
            ImmutableList<HostfullyAgency> {
        logger.atInfo().log("fetching agencies")
        return ImmutableList.copyOf(
                gson.fromJson<List<HostfullyAgency>>(
                        get("agencies/", credentials),
                        object : TypeToken<List<HostfullyAgency?>?>() {}.type))
    }

    override suspend fun getRealties(agency: HostfullyAgency, credentials: HostfullyCredentials):
            ImmutableSet<HostfullyRealty> {
        logger.atInfo().log("fetching realties for agency %s", agency.uid)
        val blob = get("properties/?agencyUid=${agency.uid}", credentials)
        val realties = blob.asJsonArray.map { e ->
            HostfullyRealty(
                    details = gson.fromJson(e, HostfullyRealtyDetails::class.java),
                    source = e
            )
        }
        return ImmutableSet.copyOf(realties)
    }

    override suspend fun getBookings(realty: HoomRealty, credentials: HostfullyCredentials):
            ImmutableList<HostfullyBooking> {
        logger.atInfo().log("fetching bookings for realty %s", realty.vendor_id_hostfully)
        val blob = get("leads/?propertyUid=${realty.vendor_id_hostfully}&limit=100", credentials)
        val bookings = blob.asJsonArray.map { e ->
            HostfullyBooking(
                    details = gson.fromJson(e, HostfullyBookingDetails::class.java),
                    source = e)
        }
        return ImmutableList.copyOf(bookings)
    }



    private suspend fun get(uri: String, credentials: HostfullyCredentials): JsonElement {
        checkArgument(!uri.startsWith("/") &&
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
