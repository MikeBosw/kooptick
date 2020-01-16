package com.kooptick.fick.hostfully

import com.google.common.base.Preconditions.checkArgument
import com.google.common.collect.ImmutableList
import com.google.common.collect.ImmutableSet
import com.google.gson.Gson
import com.google.gson.JsonElement
import com.google.gson.JsonParser
import com.google.gson.reflect.TypeToken
import com.kooptick.fick.entity.HoomRealty
import com.kooptick.fick.entity.HostfullyAgency
import com.kooptick.fick.entity.HostfullyBooking
import com.kooptick.fick.entity.HostfullyBookingDetails
import com.kooptick.fick.entity.HostfullyCredentials
import com.kooptick.fick.entity.HostfullyRealty
import com.kooptick.fick.entity.HostfullyRealtyDetails
import kotlinx.coroutines.future.await
import java.io.IOException
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse

private val HOSTFULLY_URI = URI.create("https://api.orbirental.com/v1/")

class HostfullyClient(private val http: HttpClient, private val gson: Gson) {

    suspend fun getAgencies(credentials: HostfullyCredentials): ImmutableList<HostfullyAgency> {
        return ImmutableList.copyOf(
                gson.fromJson<List<HostfullyAgency>>(
                        get("agencies/", credentials),
                        object : TypeToken<List<HostfullyAgency?>?>() {}.type))
    }

    private suspend fun get(uri: String, credentials: HostfullyCredentials): JsonElement {
        checkArgument(!uri.startsWith("/") &&
                ((!uri.contains("?") && uri.endsWith("/")) ||
                        uri.substring(0, uri.indexOf('?')).endsWith("/")))
        val response =
                http.sendAsync(
                        HttpRequest.newBuilder(HOSTFULLY_URI.resolve(uri))
                                .header("X-ORBIRENTAL-APIKEY", credentials.apiKey)
                                .GET()
                                .build(),
                        HttpResponse.BodyHandlers.ofString()
                ).await()
        if (response.statusCode() >= 400) {
            throw IOException("could not fetch realties")
        }
        return JsonParser().parse(response.body())
    }

    suspend fun getRealties(agency: HostfullyAgency, credentials: HostfullyCredentials):
            ImmutableSet<HostfullyRealty> {
        val blob = get("properties/?agencyUid=${agency.uid}", credentials)
        val realties = blob.asJsonArray.map { e ->
            HostfullyRealty(
                    details = gson.fromJson(e, HostfullyRealtyDetails::class.java),
                    source = e
            )
        }
        return ImmutableSet.copyOf(realties)
    }

    suspend fun getBookings(realty: HoomRealty, credentials: HostfullyCredentials):
            ImmutableList<HostfullyBooking> {
        val blob = get("leads/?propertyUid=${realty.vendor_id_hostfully}&limit=100", credentials)
        val bookings = blob.asJsonArray.map {
            e -> HostfullyBooking(
                details = gson.fromJson(e, HostfullyBookingDetails::class.java),
                source = e)
        }
        return ImmutableList.copyOf(bookings)
    }

}