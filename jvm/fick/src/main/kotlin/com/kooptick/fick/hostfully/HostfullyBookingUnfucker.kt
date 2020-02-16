package com.kooptick.fick.hostfully

import com.kooptick.fick.entity.HoomBookingId

/**
 * TODO: remove this and all related event classes. Not used.
 *
 * A component for unfucking Hostfully's booking API. The unfucker is Fick's central manager of
 * order-to-lead id mappings. Hostfully's booking API consists of two APIs: one that provides
 * check-in and check-out info, the other that provides $ transaction info. They call the check-in
 * and check-out API leads. They call the % transaction API orders.
 *
 * In the responses you get back from leads/ and orders/ there's no way to tie leads to orders! The
 * ids used for leads are different from the ids used for orders.
 *
 * To work around this problem, Hostfully allows you to query for an order using a lead id - *one at
 * a time*. Alternately, you could query for a *single* lead using the order id (I think). In any
 * case, there is no way to get a mapping from order to lead in bulk. It's one by one.
 *
 * When you import a realty's bookings for the very first time, say 1,000 of them, you first make a
 * single query for all the leads - and then you make 1,000 additional queries for each order. Ah!
 * Provided that we SAVE the mapping from lead ids to order ids on our end, future updates to the
 * bookings already loaded can be done in bulk (because we have the mappings). Each new booking
 * still requires its own extra query, but that's fine because new bookings are infrequent.
 */
interface HostfullyBookingUnfucker {
    fun orderFor(booking: HoomBookingId): String?
    fun leadFor(booking: HoomBookingId): String?
}