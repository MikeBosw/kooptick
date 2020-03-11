package com.kooptick.fick.service.importer.hostfully

import com.google.common.base.Preconditions.checkArgument
import com.google.common.collect.ImmutableList
import com.google.common.collect.ImmutableList.toImmutableList
import com.google.common.collect.ImmutableSet
import com.google.common.collect.ImmutableSet.toImmutableSet
import com.google.common.collect.Iterables
import com.google.common.flogger.FluentLogger
import com.google.gson.Gson
import com.google.inject.Singleton
import com.kooptick.fick.common.coroutine.NonPrivateForDebugging
import com.kooptick.fick.common.time.WallClock
import com.kooptick.fick.entity.Cents
import com.kooptick.fick.entity.HOOM_TIMESTAMP_FORMAT
import com.kooptick.fick.entity.HoomBooking
import com.kooptick.fick.entity.HoomBookingId
import com.kooptick.fick.entity.HoomRealty
import com.kooptick.fick.entity.HoomRealtyStub
import com.kooptick.fick.entity.HostfullyAgency
import com.kooptick.fick.entity.HostfullyBooking
import com.kooptick.fick.entity.HostfullyCredentials
import com.kooptick.fick.entity.HostfullyIntegration
import com.kooptick.fick.entity.HostfullyOrder
import com.kooptick.fick.entity.HostfullyRealty
import com.kooptick.fick.entity.IntegrationStatus
import com.kooptick.fick.entity.User
import com.kooptick.fick.entity.computePayout
import com.kooptick.fick.entity.parseCheckInDate
import com.kooptick.fick.entity.parseCheckOutDate
import com.kooptick.fick.entity.parseStayDate
import com.kooptick.fick.entity.toRealty
import com.kooptick.fick.hoom.HoomClient
import com.kooptick.fick.hostfully.HostfullyHttpApiKeyException
import com.kooptick.fick.hostfully.HostfullyClient
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import java.io.IOException
import java.math.BigDecimal
import java.time.Duration
import javax.inject.Inject

class IntegrationException(val status: IntegrationStatus, message: String?, cause: Throwable?) :
        Exception(message, cause)

private data class RealtiesFetched(val toCreate: ImmutableSet<HoomRealtyStub>,
                                   val toUpdate: ImmutableSet<HoomRealty>)

@Singleton
class HostfullyImporterImpl @Inject private constructor(
    private val hostfully: HostfullyClient,
    private val clock: WallClock,
    private val gson: Gson,
    private val hoomFactory: HoomClient.Factory
) : HostfullyImporter {

    private val logger = FluentLogger.forEnclosingClass()

    @NonPrivateForDebugging
    suspend fun failIntegration(
        hoom: HoomClient,
        integration: HostfullyIntegration,
        error: Exception?,
        message: String,
        status: IntegrationStatus
    ) {
        if (error != null) {
            logger.atSevere().withCause(error).log(message)
        } else {
            logger.atSevere().log(message)
        }
        hoom.updateIntegration(
                integration.id!!,
                integration.copy(
                        lastFailed = clock.rightNow(),
                        lastFailure = message,
                        lastStatus = status))
    }

    /** Runs an import using the given integration. Safe to re-run. */
    override suspend fun runImport(user: User, integration: HostfullyIntegration) {
        logger.atInfo().log("running integration %s for user %s", integration.id, user)
        val hoom = hoomFactory.create(user)
        hoom.updateIntegration(
                integration.id!!, integration.copy(lastStatus = IntegrationStatus.STARTED))
        val credentials = integration.credentials
        val agencies: ImmutableList<HostfullyAgency>
        try {
            agencies = hostfully.getAgencies(credentials)
        } catch (e: HostfullyHttpApiKeyException) {
            failIntegration(
                    hoom,
                    integration,
                    e,
                    "Integration for $user failed. Error: ${e.message}",
                    IntegrationStatus.ERROR_BAD_API_KEY)
            return
        } catch (e: IOException) {
            failIntegration(
                    hoom,
                    integration,
                    e,
                    "Integration for $user failed. Error: ${e.message}",
                    IntegrationStatus.ERROR_UNKNOWN)
            return
        }
        if (agencies.size != 1) {
            failIntegration(
                    hoom,
                    integration,
                    null,
                    "Integration for $user did not complete. Wanted exactly 1 agency for this " +
                            "API key. Got: $agencies",
                    if (agencies.size == 0) {
                        IntegrationStatus.ERROR_NO_AGENCIES
                    } else {
                        IntegrationStatus.ERROR_MULTIPLE_AGENCIES
                    })
            return
        }
        val agency = agencies.first()!!
        try {
            loadEverything(hoom, agency, credentials, integration)
        } catch (e: IntegrationException) {
            failIntegration(
                    hoom,
                    integration,
                    e,
                    "Integration for $user did not complete. Error: ${e.message}",
                    e.status)
        } catch (e: Exception) {
            failIntegration(
                    hoom,
                    integration,
                    e,
                    "Integration for $user did not complete. Error: ${e.message}",
                    IntegrationStatus.ERROR_UNKNOWN)
        }
    }

    @NonPrivateForDebugging
    suspend fun loadEverything(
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
        val realtiesFetched = fetchRealties(hoom, realtiesHostfully, realtiesKnown)
        hoom.updateRealties(realtiesFetched.toUpdate)
        val realtiesCreated = hoom.createRealties(realtiesFetched.toCreate)
        updateStatus(hoom, integrationPendingImport, IntegrationStatus.STORED_REALTIES)
        val allRealties = ImmutableSet.copyOf(Iterables.concat(realtiesKnown, realtiesCreated))
        val bookingsPartial = loadBookingsWithoutFinances(hoom, agency, allRealties, credentials)
        updateStatus(hoom, integrationPendingImport, IntegrationStatus.STORED_ALL_BOOKINGS)
        loadFinancesSlowly(hoom, agency, bookingsPartial, credentials)
        updateStatus(hoom, integrationPendingImport.copy(
                lastImported = clock.rightNow(),
                lastImportBlob = gson.toJson(realtiesFetched)),
                IntegrationStatus.STORED_ALL_BOOKINGS_WITH_FINANCES)
    }

    private fun fetchRealties(
        hoom: HoomClient,
        realtiesHostfully: ImmutableSet<HostfullyRealty>,
        realtiesKnown: ImmutableSet<HoomRealty>
    ):
            RealtiesFetched {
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
        val realtiesKnownByVendorId = realtiesKnown.filter{ r ->
            r.vendor_id_hostfully != null
        }.map { r ->
            r.vendor_id_hostfully to r
        }.toMap()
        val realtiesToCreate = realtiesAsFetched.filter { r ->
            r.vendor_id_hostfully != null && realtiesKnownByVendorId[r.vendor_id_hostfully] == null
        }.stream().collect(toImmutableSet())
        val realtiesToUpdate = realtiesAsFetched.filter { r ->
            r.vendor_id_hostfully != null && realtiesKnownByVendorId[r.vendor_id_hostfully] != null
        }.map { r ->
            r.toRealty(realtiesKnownByVendorId.getValue(r.vendor_id_hostfully).id)
        }.stream().collect(toImmutableSet())
        return RealtiesFetched(realtiesToCreate, realtiesToUpdate)
    }

    @NonPrivateForDebugging
    suspend fun loadBookingsWithoutFinances(
        hoom: HoomClient,
        agency: HostfullyAgency,
        realties: ImmutableSet<HoomRealty>,
        credentials: HostfullyCredentials
    ) = coroutineScope {
        realties.map { realty ->
            async {
                realty to loadBookingsWithoutFinances(hoom, agency, realty, credentials)
            }
        }.map { deferredBookings ->
            deferredBookings.await()
        }
    }

    @NonPrivateForDebugging
    suspend fun loadFinancesSlowly(
        hoom: HoomClient,
        agency: HostfullyAgency,
        bookingsByRealty: List<Pair<HoomRealty, ImmutableList<HoomBooking>>>,
        credentials: HostfullyCredentials
    ) = coroutineScope {
        val bookingsFetchedIndividually = bookingsByRealty.map { (realty, bookings) ->
            async {
                loadFinancesSlowly(hoom, agency, realty, bookings, credentials)
            }
        }.map { deferredBookings ->
            deferredBookings.await()
        }.sum()
        logger.atInfo().log("fetched a total of %s bookings individually for agency %s (%s)",
                bookingsFetchedIndividually, agency.name, agency.uid)
    }

    @NonPrivateForDebugging
    suspend fun loadBookingsWithoutFinances(
        hoom: HoomClient,
        agency: HostfullyAgency,
        realty: HoomRealty,
        credentials: HostfullyCredentials
    ): ImmutableList<HoomBooking> {
        val leads = hostfully.getLeads(agency, realty, credentials)
        val bookingFromHoomByLeadId = hoom.getBookings(realty).map { b ->
            b.vendorIdHostfully to b
        }.toMap()
        val bookingsToSave = ImmutableList.copyOf(
                leads.map { lead ->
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
                    val asLastKnown = bookingFromHoomByLeadId[lead.uid]
                    val updatedBlob = (asLastKnown?.importBlobHostfully?.copy(lead = lead)
                            ?: HostfullyBooking(lead = lead, order = null,
                                    knownToBeOrderless = false))
                    return@map HoomBooking(
                            id = asLastKnown?.id,
                            startAt = startAt,
                            endAt = endAt,
                            realty = realty,
                            vendorIdHostfully = lead.uid,
                            revenue = asLastKnown?.revenue,
                            cleaningFee = asLastKnown?.cleaningFee,
                            importBlobHostfully = updatedBlob)
                })
        logger.atInfo().log("loading bookings without financial data for %s", realty)
        val bookingsCreatedByLeadId = hoom.createVendorBookings(bookingsToSave.filter { b ->
            !bookingFromHoomByLeadId.containsKey(b.vendorIdHostfully)
        }, realty).map {
            it.vendorIdHostfully to it
        }.toMap()
        hoom.updateVendorBookings(bookingsToSave.filter {
            // update the booking if something about the lead is different or if we never loaded it
            val oldBlob = bookingFromHoomByLeadId[it.vendorIdHostfully]?.importBlobHostfully
            if (bookingFromHoomByLeadId[it.vendorIdHostfully] == null) {
                return@filter false
            }
            if (oldBlob == null) {
                return@filter true
            }
            return@filter it.importBlobHostfully?.lead != oldBlob.lead
        })
        val realtyWithImportStamp = realty.copy(last_booking_import = clock.rightNow())
        hoom.updateRealty(realtyWithImportStamp)
        logger.atInfo().log("loaded bookings without financial data for %s", realtyWithImportStamp)
        return bookingsToSave.map {
            return@map it.copy(id = it.id ?: bookingsCreatedByLeadId[it.vendorIdHostfully]?.id)
        }.stream().collect(toImmutableList())
    }

    @NonPrivateForDebugging
    suspend fun loadFinancesSlowly(
        hoom: HoomClient,
        agency: HostfullyAgency,
        realty: HoomRealty,
        bookings: ImmutableList<HoomBooking>,
        credentials: HostfullyCredentials
    ): Int {
        checkArgument(bookings.all { it.id != null })
        logger.atInfo().log("ensuring all ${bookings.size} bookings' transactions for realty " +
                "${realty.vendor_id_hostfully} using Hoom client @${hoom.hashCode()} and " +
                "credentials @${credentials.apiKey.hashCode()}")

        // first, make use of any lead-to-order mappings that we've already stored in Hoom
        val ordersAsFetchedById = hostfully.getOrders(agency, realty, credentials).filter {
            it.uid != null
        }.map {
            it.uid to it
        }.toMap()
        val bookingsUpdated = bookings.filter {
            it.importBlobHostfully?.order?.uid?.let { uid -> ordersAsFetchedById[uid] } != null
        }.map {
            withOrder(it, ordersAsFetchedById.getValue(it.importBlobHostfully!!.order!!.uid))
        }
        hoom.updateVendorBookings(bookingsUpdated)
        logger.atInfo().log("updated payment info for %s booking(s) at once", bookingsUpdated.size)

        // then, check for bookings for which we once DID get an order but their API returned nada.
        bookings.filter {
            it.importBlobHostfully?.order?.uid != null &&
                    ordersAsFetchedById[it.importBlobHostfully.order.uid] == null
        }.let {
            if (it.isNotEmpty()) {
                logger.atSevere().log("missing transaction info for %s bookings: %s", it.size, it)
            }
        }

        // then, for the remainder, query the financial details of each bloody booking, one by one
        val bookingIdsHydrated = bookingsUpdated.map { b -> b.id }.toSet()
        val bookingsToHydrate = bookings.filter {
            !bookingIdsHydrated.contains(it.id) && isWorthRefreshing(it.importBlobHostfully!!)
        }.sortedWith(Comparator { b1, b2 -> comparePriority(clock, b1, b2) })
        logger.atInfo().log("querying payment info for %s booking(s) one by one",
                bookingsToHydrate.size)
        val bookingsHydrated = bookingsToHydrate.map {
            val order: HostfullyOrder?
            try {
                order = hostfully.getOrder(
                        HoomBookingId(it.id!!), it.importBlobHostfully!!, credentials)
            } catch (e: Exception) {
                logger.atSevere().withCause(e).log("failed to fetch $ transactions for %s", it)
                return@map null
            }
            if (order == null) {
                logger.atInfo().log("booking %s (Hostfully lead id %s) has no transaction info",
                        it.id, it.importBlobHostfully.lead.uid)
                return@map it.copy(importBlobHostfully = it.importBlobHostfully.copy(
                        knownToBeOrderless = true))
            }
            return@map withOrder(it, order)
        }.filterNotNull()
        hoom.updateVendorBookings(bookingsHydrated)
        return bookingsToHydrate.size
    }

    private fun isWorthRefreshing(booking: HostfullyBooking): Boolean {
        checkArgument(!booking.knownToBeOrderless || booking.order == null,
                "booking is \"known to be orderless\" but has an order: %s", booking)
        // if we've never tried fetching this order, this isn't a "refresh," it's a first-time fetch
        if (booking.order == null && !booking.knownToBeOrderless) {
            logger.atFine().log("will try for the very first time to fetch $ info for \"lead\" %s",
                    booking.lead.uid)
            return true
        }
        // if we checked for the order and never got it, and it's old enough, let's not check again.
        // if we have the order, but it's old, let's not refresh. either way, old -> skip
        if (parseCheckOutDate(booking.lead.checkOutDate) < clock.ago(Duration.ofDays(31))) {
            return false
        }
        // whether we have the order or we've checked for the order and never got it, there's no
        // need to refresh $ info for a block or a decline because no money changed hands.
        if (booking.lead.status.toUpperCase().trim().let {it == "BLOCKED" || it == "DECLINED"}) {
            return false
        }
        if (booking.knownToBeOrderless) {
            // if we checked for an order, never got one, and it's just a cancel, skip it.
            if (booking.lead.status.toUpperCase().trim().startsWith("CANCELLED")) {
                return false
            } else {
                // even though we've confirmed this booking had no financial details, we re-check
                // because we don't understand why. it's not old, blocked, cancelled, or declined.
                logger.atWarning().log("will fetch $ info for booking with Hostfully lead id %s; " +
                        "we know it had no order last time, but it's not blocked, cancelled, " +
                        "declined, or old: %s", booking.lead.uid, booking)
            }
        }
        return true
    }

    private fun withOrder(booking: HoomBooking, orderUnadjusted: HostfullyOrder): HoomBooking {
        val status = booking.importBlobHostfully?.lead?.status ?: ""
        val isAborted = status.toLowerCase().trim().let {
            it.startsWith("cancel") || it.startsWith("decline") || it.startsWith("blocked")
        }
        val cleaningFeeAmount = if (isAborted) "0" else orderUnadjusted.cleaningFeeAmount
        val order = orderUnadjusted.copy(cleaningFeeAmount = cleaningFeeAmount)
        return booking.copy(
                revenue = order.computePayout(),
                cleaningFee = Cents(
                        (BigDecimal(order.cleaningFeeAmount) * BigDecimal(100)).toInt()
                ),
                importBlobHostfully = booking.importBlobHostfully!!.copy(
                        order = order, knownToBeOrderless = false)
        )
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
