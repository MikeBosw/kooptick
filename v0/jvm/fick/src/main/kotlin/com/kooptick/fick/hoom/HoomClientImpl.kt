package com.kooptick.fick.hoom

import com.google.common.base.Preconditions.checkArgument
import com.google.common.collect.ImmutableList
import com.google.common.collect.ImmutableList.toImmutableList
import com.google.common.collect.ImmutableSet
import com.google.common.collect.Maps
import com.google.common.eventbus.EventBus
import com.google.common.flogger.FluentLogger
import com.google.gson.Gson
import com.google.gson.JsonElement
import com.google.gson.JsonParser
import com.google.gson.reflect.TypeToken
import com.google.inject.assistedinject.Assisted
import com.kooptick.fick.common.coroutine.NonPrivateForDebugging
import com.kooptick.fick.common.time.WallClock
import com.kooptick.fick.entity.HasHoomIntegrationProps
import com.kooptick.fick.entity.HoomBooking
import com.kooptick.fick.entity.HoomBookingForJson
import com.kooptick.fick.entity.HoomIntegrationForJson
import com.kooptick.fick.entity.HoomIntegrationFromJson
import com.kooptick.fick.entity.HoomRealty
import com.kooptick.fick.entity.HoomRealtyJson
import com.kooptick.fick.entity.HoomRealtyStub
import com.kooptick.fick.entity.RealtyVendor
import com.kooptick.fick.entity.User
import com.kooptick.fick.entity.event.HoomIntegrationCreated
import com.kooptick.fick.entity.event.HoomIntegrationUpdated
import com.kooptick.fick.entity.toIntegration
import com.kooptick.fick.entity.toJsonizable
import com.kooptick.fick.entity.toRealty
import com.kooptick.fick.entity.toStandard
import com.kooptick.fick.entity.toStub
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
import javax.inject.Inject
import kotlinx.coroutines.future.await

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
    private val hoomAdmin: HoomClientAdmin,
    private val gson: Gson,
    private val clock: WallClock,
    private val bus: EventBus
) : HoomClient {

    private val logger = FluentLogger.forEnclosingClass()

    private suspend fun getOrRefreshUserHat(): String {
        val freshHat = hoomAdmin.ifFresh(hatByUser[user])
        if (freshHat.isPresent) {
            return freshHat.get()
        }
        val body = """{ "target_user_id": "${user.id()}" }"""
        return post(hoom("token-of/", asFick = true), body).asJsonObject.get("access").asString
    }

    private suspend fun hoom(uri: String, asFick: Boolean = false): HttpRequest.Builder {
        checkArgument(!uri.startsWith("/") &&
                ((!uri.contains("?") && uri.endsWith("/")) ||
                        uri.contains("?") && uri.substring(0, uri.indexOf('?')).endsWith("/")), uri)
        if (asFick) {
            if (!hoomAdmin.ifFresh(hatForFick).isPresent) {
                hatForFick = hoomAdmin.fetchFreshFickHat()
            }
        }
        val hat: String = if (asFick) {
            hatForFick!!
        } else {
            getOrRefreshUserHat()
        }
        return HttpRequest.newBuilder(URI.create(HOOM_URL).resolve(uri))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer $hat")
    }

    @NonPrivateForDebugging
    suspend fun put(request: HttpRequest.Builder, body: String): JsonElement {
        val response =
                http.sendAsync(
                        request.PUT(BodyPublishers.ofString(body)).build(),
                        HttpResponse.BodyHandlers.ofString())
                        .await()
        if (response.statusCode() >= 400) {
            logger.atSevere().log(
                    "failed PUT of %s, body=%s: %s", request.build(), body, response.body())
            throw IOException("failed PUT ${request.build()}")
        }
        return JsonParser().parse(response.body())
    }

    private suspend fun delete(request: HttpRequest.Builder): JsonElement {
        val response =
                http.sendAsync(
                        request.DELETE().build(),
                        HttpResponse.BodyHandlers.ofString())
                        .await()
        if (response.statusCode() >= 400) {
            logger.atSevere().log("failed DELETE of %s: %s", request.build(), response.body())
            throw IOException("failed DELETE ${request.build()}")
        }
        return JsonParser().parse(response.body())
    }

    suspend fun post(request: HttpRequest.Builder, body: String): JsonElement {
        val response =
                http.sendAsync(
                        request.POST(BodyPublishers.ofString(body)).build(),
                        HttpResponse.BodyHandlers.ofString())
                        .await()
        if (response.statusCode() >= 400) {
            logger.atSevere().log(
                    "failed POST of %s, body=%s: %s", request.build(), body, response.body())
            throw IOException("failed POST ${request.build()}")
        }
        return JsonParser().parse(response.body())
    }

    private suspend fun get(request: HttpRequest.Builder): JsonElement {
        val response =
                http.sendAsync(request.GET().build(), HttpResponse.BodyHandlers.ofString())
                        .await()
        if (response.statusCode() >= 400) {
            logger.atSevere().log("failed GET of %s: %s", request.build(), response.body())
            throw IOException("failed GET ${request.build()}")
        }
        return JsonParser().parse(response.body())
    }

    override suspend fun getRealties(): ImmutableSet<HoomRealty> {
        val result = get(hoom("realties/"))
        // TODO: this is currently broken!
        val realties = result.asJsonArray
        return ImmutableSet.copyOf(realties.map {
            gson.fromJson(it, HoomRealtyJson::class.java).toRealty()
        })
    }

    override suspend fun updateRealties(realties: Set<HoomRealty>) {
        val now = clock.rightNow()
        for (realty in realties) {
            updateRealty(realty)
        }
        logger.atInfo().log("updated %s realties in %s seconds", realties.size, Duration.between(now, clock.rightNow()).toMillis() / 1000.0)
    }

    override suspend fun updateRealty(realty: HoomRealty) {
        put(hoom("realties/${realty.id}/"), gson.toJson(realty.toStub(user.id())))
    }

    override suspend fun createRealties(realties: Collection<HoomRealtyStub>):
            ImmutableList<HoomRealty> {
        val result = post(
                hoom("realties/"), gson.toJson(realties.map { r -> r.copy(user = user.id()) }))
        return ImmutableList.copyOf(result.asJsonArray.map { e ->
            gson.fromJson(e, HoomRealty::class.java)
        })
    }

    override suspend fun getBookings(realty: HoomRealty): ImmutableList<HoomBooking> {
        val json = get(hoom("bookings/?realty=%s".format(realty.id)))
        val type = object : TypeToken<List<HoomBookingForJson>>() {}.type
        return gson.fromJson<List<HoomBookingForJson>>(json, type).map { b ->
            b.toStandard(realty)
        }.stream().collect(toImmutableList())
    }

    override suspend fun createVendorBookings(bookings: Collection<HoomBooking>, realty: HoomRealty):
            ImmutableList<HoomBooking> {
        if (bookings.isEmpty()) {
            return ImmutableList.of()
        }
        val jsonOut = gson.toJson(bookings.map(HoomBooking::toJsonizable))
        val begin = clock.rightNow()
        val jsonIn = post(hoom("bookings/"), jsonOut)
        val type = object : TypeToken<List<HoomBookingForJson>>() {}.type
        val created = gson.fromJson<List<HoomBookingForJson>>(jsonIn, type).map {
            it.toStandard(realty)
        }.stream().collect(toImmutableList())
        logger.atFine().log("created %s bookings in %s ms", created.size,
                Duration.between(begin, clock.rightNow()).toMillis())
        return created
    }

    override suspend fun updateVendorBookings(bookings: List<HoomBooking>) {
        if (bookings.isEmpty()) {
            return
        }
        val begin = clock.rightNow()
        post(hoom("bookings/"), gson.toJson(bookings.map(HoomBooking::toJsonizable)))
        logger.atInfo().log("updated %s booking(s) in %s ms", bookings.size,
                Duration.between(begin, clock.rightNow()).toMillis())
    }

    override suspend fun updateBooking(bookingId: String, booking: HoomBooking) {
        checkArgument(booking.id.equals(bookingId), "ids don't match")
        put(hoom("bookings/${booking.id}/"), gson.toJson(booking.toJsonizable()))
    }

    override suspend fun deleteBooking(bookingId: String) {
        delete(hoom("bookings/$bookingId/"))
    }

    override suspend fun <C : Any, I : Any> createIntegration(
        integration: HasHoomIntegrationProps<C, I>
    ): String {
        val json = post(hoom("integrations/"), gson.toJson(integration.toJsonizable()))
        val asCreated = gson.fromJson(json, HoomIntegrationForJson::class.java)
        bus.post(HoomIntegrationCreated(user, asCreated))
        return asCreated.id!!
    }

    override suspend fun <C : Any, I : Any> updateIntegration(
        integrationId: String,
        integration: HasHoomIntegrationProps<C, I>
    ) {
        logger.atInfo().log("updating integration %s for user %s", integrationId, user)
        checkArgument(integration.id == null || integration.id.equals(integrationId),
                "ids don't match: %s and %s", integrationId, integration.id)
        val asUpdated = integration.toJsonizable()
        put(hoom("integrations/$integrationId/"), gson.toJson(asUpdated))
        bus.post(HoomIntegrationUpdated(user, asUpdated))
    }

    override suspend fun deleteIntegration(integrationId: String) {
        delete(hoom("integrations/$integrationId/"))
    }

    override suspend fun <T : HasHoomIntegrationProps<*, *>> getIntegration(vendor: RealtyVendor): T? {
        logger.atInfo().log("getting integration of type %s for user %s", vendor, user)
        val json = get(hoom("integrations/?vendor=$vendor")).asJsonArray
        val integrations = gson.fromJson<List<HoomIntegrationFromJson>>(
                json, object : TypeToken<List<HoomIntegrationFromJson>>() {}.type)
        return integrations.firstOrNull()?.toIntegration()
    }
}
