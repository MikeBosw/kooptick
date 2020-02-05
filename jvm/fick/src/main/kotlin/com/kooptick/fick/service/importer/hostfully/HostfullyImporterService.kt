package com.kooptick.fick.service.importer.hostfully

import com.google.common.collect.ImmutableList
import com.google.common.collect.ImmutableList.toImmutableList
import com.google.common.collect.ImmutableSet
import com.google.common.collect.ImmutableSet.toImmutableSet
import com.google.common.collect.Iterables
import com.google.common.flogger.FluentLogger
import com.google.gson.Gson
import com.google.inject.Singleton
import com.kooptick.fick.common.time.WallClock
import com.kooptick.fick.entity.Cents
import com.kooptick.fick.entity.HOOM_TIMESTAMP_FORMAT
import com.kooptick.fick.entity.HoomBooking
import com.kooptick.fick.entity.HoomRealty
import com.kooptick.fick.entity.HoomRealtyStub
import com.kooptick.fick.entity.HostfullyAgency
import com.kooptick.fick.entity.HostfullyCredentials
import com.kooptick.fick.entity.HostfullyIntegration
import com.kooptick.fick.entity.HostfullyOrder
import com.kooptick.fick.entity.HostfullyOrderFee
import com.kooptick.fick.entity.HostfullyRealty
import com.kooptick.fick.entity.IntegrationStatus
import com.kooptick.fick.entity.RealtyVendor
import com.kooptick.fick.entity.User
import com.kooptick.fick.entity.isAirbnbFee
import com.kooptick.fick.entity.parseCheckInDate
import com.kooptick.fick.entity.parseCheckOutDate
import com.kooptick.fick.entity.parseStayDate
import com.kooptick.fick.hoom.HoomClient
import com.kooptick.fick.hostfully.HostfullyClient
import kotlinx.coroutines.GlobalScope
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import java.io.IOException
import java.math.BigDecimal
import java.util.Optional
import javax.inject.Inject

@Singleton
class HostfullyImporterService @Inject private constructor(
        private val hoomFactory: HoomClient.Factory,
        private val hostfully: HostfullyClient,
        private val clock: WallClock,
        private val gson: Gson
) {

    private val logger = FluentLogger.forEnclosingClass()

    /**
     * Creates a new integration. If an integration already exists but was never successful,
     * replaces that integration. If an integration already exists and was successful at least once,
     * throws {@link IllegalArgumentException}.
     */
    fun createIntegration(user: User, credentials: HostfullyCredentials): HostfullyIntegration {
        return createIntegration(user, credentials, false)
    }

    @Suppress("unused")
    fun createOrReplaceIntegration(user: User, credentials: HostfullyCredentials):
            HostfullyIntegration {
        return createIntegration(user, credentials, true)
    }

    /*private*/ fun createIntegration(
            user: User,
            credentials: HostfullyCredentials,
            okToReplaceSuccessfulIntegration: Boolean
    ):
            HostfullyIntegration {
        logger.atInfo().log("importing Hostfully agencies for user ${user.username()}")
        val hoom = hoomFactory.create(user)
        val integrationWithoutId = HostfullyIntegration(
                id = null,
                created = clock.rightNow(),
                user = user.id(),
                credentials = credentials,
                lastImported = null,
                lastImportBlob = null,
                lastStatus = null,
                lastFailed = null,
                lastFailure = null)
        val integrationId = runBlocking {
            val existing: HostfullyIntegration? = hoom.getIntegration(RealtyVendor.HOSTFULLY)
            if (existing?.id != null) {
                if (existing.credentials != integrationWithoutId.credentials) {
                    if (existing.lastImported != null && !okToReplaceSuccessfulIntegration) {
                        throw IllegalStateException("unintentionally attempted to replace a " +
                                "previously successful integration")
                    }
                    hoom.updateIntegration(existing.id, integrationWithoutId)
                }
                existing.id
            } else {
                hoom.createIntegration(integrationWithoutId)
            }
        }
        val integration = integrationWithoutId.copy(id = integrationId)
        GlobalScope.launch { runImport(hoom, integration) }
        return integration
    }

    /** Runs an import using the given integration. Safe to re-run. */
    suspend fun runImport(hoom: HoomClient, integration: HostfullyIntegration) {
        val credentials = integration.credentials
        val user = hoom.user
        val integrationId = integration.id!!

        val agencies: ImmutableList<HostfullyAgency>
        try {
            agencies = hostfully.getAgencies(credentials)
        } catch (e: IOException) {
            logger.atSevere().log("Integration for $user failed. The API key may be incorrect.")
            hoom.updateIntegration(
                    integrationId,
                    integration.copy(
                            lastFailed = clock.rightNow(),
                            lastFailure = "${e.message}",
                            lastStatus = IntegrationStatus.ERROR_BAD_API_KEY))
            return
        }
        if (agencies.size != 1) {
            logger.atSevere().log(
                    "Integration for $user did not complete. Wanted exactly 1 agency for this" +
                            " API key. Got: $agencies")
            hoom.updateIntegration(
                    integrationId,
                    integration.copy(
                            lastFailed = clock.rightNow(),
                            lastFailure = "Wanted exactly 1 agency for this API key. Got: " +
                                    "$agencies",
                            lastStatus = if (agencies.size == 0) {
                                IntegrationStatus.ERROR_NO_AGENCIES
                            } else {
                                IntegrationStatus.ERROR_MULTIPLE_AGENCIES
                            }))
        }
        val agency = agencies.first()!!
        try {
            loadEverything(hoom, agency, credentials, integration)
        } catch (e: Exception) {
            logger.atSevere().withCause(e).log("Integration for $user did not complete.")
            hoom.updateIntegration(integrationId,
                    integration.copy(
                            lastFailed = clock.rightNow(),
                            lastFailure = "Integration failed or incomplete."))
        }
    }

    /*private*/ suspend fun loadEverything(
            hoom: HoomClient,
            agency: HostfullyAgency,
            credentials: HostfullyCredentials,
            integrationPendingImport: HostfullyIntegration
    ) {
        // Partial failures could get very messy here if we're not extra careful.
        val realtiesHostfully = hostfully.getRealties(agency, credentials)
        updateStatus(hoom, integrationPendingImport, IntegrationStatus.FETCHED_REALTIES)
        val realtiesKnown = hoom.getRealties().filter { r ->
            r.vendor_id_hostfully != null
        }.stream().collect(toImmutableSet())
        val realtiesAsFetched = fetchNewRealties(hoom, realtiesHostfully, realtiesKnown)
        val realtiesCreated = hoom.createRealties(realtiesAsFetched)
        updateStatus(hoom, integrationPendingImport, IntegrationStatus.STORED_REALTIES)
        val allRealties = ImmutableSet.copyOf(Iterables.concat(realtiesKnown, realtiesCreated))
        loadBookings(hoom, agency, allRealties, credentials)
        updateStatus(hoom, integrationPendingImport, IntegrationStatus.STORED_ALL_BOOKINGS)
        hoom.updateIntegration(
                integrationPendingImport.id!!,
                integrationPendingImport.copy(
                        lastImported = clock.rightNow(),
                        lastImportBlob = gson.toJson(realtiesAsFetched),
                        lastStatus = IntegrationStatus.STORED_ALL_BOOKINGS
                ))
    }

    /*private*/ suspend fun fetchNewRealties(
            hoom: HoomClient,
            realtiesHostfully: ImmutableSet<HostfullyRealty>,
            realtiesKnown: ImmutableSet<HoomRealty>
    ):
            ImmutableList<HoomRealtyStub> {
        val lastBookingImportByRealtyVendorId = realtiesKnown.map { r ->
            r.vendor_id_hostfully to r.last_booking_import?.let(HOOM_TIMESTAMP_FORMAT::format)
        }.toMap()
        val realtiesAsFetched = realtiesHostfully.map { r ->
            HoomRealtyStub(
                    name = r.details.name,
                    address = "${r.details.address1}\n${r.details.address2}",
                    user = hoom.user.id(),
                    vendor_id_hostfully = r.details.uid,
                    last_booking_import = lastBookingImportByRealtyVendorId[r.details.uid]
            )
        }.stream().collect(toImmutableList())
        val realtyVendorIdsKnown = realtiesKnown.map { r ->
            r.vendor_id_hostfully
        }.stream().collect(toImmutableSet())
        return realtiesAsFetched.filter { r ->
            r.vendor_id_hostfully != null && !realtyVendorIdsKnown.contains(r.vendor_id_hostfully)
        }.stream().collect(toImmutableList())
    }

    /*private*/ suspend fun loadBookings(
            hoom: HoomClient,
            agency: HostfullyAgency,
            realties: ImmutableSet<HoomRealty>,
            credentials: HostfullyCredentials
    ) = coroutineScope {
        // TODO: wayyyy too synchronous (we fail all if one fails), but i'll have to come back and
        //   fix it later. It's supposed to be coroutine-based already though. Should confirm that.
        realties.map { realty ->
            async {
                val bookingsWithoutFinances = hostfully.getBookings(agency, realty, credentials)

                // NOTE: we have to fetch order details one by one, chewing up our quota, because
                // Hostfully's bulk order endpoint returns orders whose ids DO NOT match up with the
                // lead ids. I'm talking with Hostfully about whether there's a workaround here.

                val toBigDecimal = { s: String -> s.replace(",", "").let(::BigDecimal) }
                val payoutOf = { o: HostfullyOrder ->
                    toBigDecimal(o.subTotal)
                            .plus(toBigDecimal(o.cleaningFeeAmount))
                            .plus(toBigDecimal(
                                    // TODO: warn when a booking is missing an Airbnb fee
                                    Optional.ofNullable(
                                            o.orderFees.find(HostfullyOrderFee::isAirbnbFee)?.amount)
                                            .orElse("0")))
                            .multiply(BigDecimal.valueOf(100))
                            .let { v ->
                                Cents(v.toInt())
                            }
                }
                val orderById: MutableMap<String, HostfullyOrder> = hashMapOf()
                for (booking in bookingsWithoutFinances) {
                    val order = try {
                        hostfully.getOrder(booking, credentials)
                    } catch (e: Exception) {
                        logger.atSevere().withCause(e).log(
                                "booking %s will be ignored because we couldn't get financial info",
                                booking)
                        continue
                    }
                    orderById.put(booking.lead.uid, order)
                }

                val bookings = bookingsWithoutFinances.filter { b ->
                    orderById.containsKey(b.lead.uid)
                }

                if (bookingsWithoutFinances.size > bookings.size) {
                    logger.atWarning().log(
                            "ignoring %s bookings for realty %s b/c we did not get their payouts",
                            bookingsWithoutFinances.size - bookings.size,
                            realty.id)
                }
                val bookingsKnown = hoom.getBookings(realty)
                        .map(HoomBooking::vendorIdHostfully)
                        .stream()
                        .collect(toImmutableSet())
                val bookingsForHoom = ImmutableList.copyOf(
                        bookings.filter { booking ->
                            !bookingsKnown.contains(booking.lead.uid)
                        }.map { booking ->
                            booking.copy(order=orderById.getValue(booking.lead.uid))
                        }.map { booking ->
                            val lead = booking.lead
                            val dates = lead.stayDetails
                            val startAt = if (dates.arrivalDate == null) {
                                parseCheckInDate(lead.checkInDate)
                            } else {
                                parseStayDate(dates.arrivalDate)
                            }
                            val endAt = if (dates.departureDate == null) {
                                parseCheckOutDate(lead.checkOutDate)
                            } else {
                                parseStayDate(dates.departureDate)
                            }
                            HoomBooking(
                                    id = null,
                                    startAt = startAt,
                                    endAt = endAt,
                                    realty = realty,
                                    vendorIdHostfully = lead.uid,
                                    revenue = payoutOf(orderById.getValue(lead.uid)),
                                    cleaningFee = Cents(
                                            (lead.property.cleaningFeeAmount * 100).toInt()),
                                    importBlobHostfully = booking)
                        })
                hoom.createBookings(bookingsForHoom)
                val realtyWithImportStamp = realty.copy(last_booking_import = clock.rightNow())
                hoom.updateRealty(realtyWithImportStamp)
                logger.atInfo().log("loaded bookings for %s", realtyWithImportStamp)
            }
        }.forEach { deferred ->
            // TODO: block on all of them even if there's an exception
            deferred.await()
        }
    }

    private suspend fun updateStatus(
            hoom: HoomClient,
            integration: HostfullyIntegration,
            status: IntegrationStatus
    ) {
        logger.atInfo().log("integration %s: %s", integration.id, status)
        hoom.updateIntegration(integration.id!!, integration.copy(lastStatus = status))
    }
}
