package com.kooptick.fick.service.importer.hostfully

import com.google.common.truth.Truth.assertThat
import com.kooptick.fick.common.time.testing.FakeClock
import com.kooptick.fick.entity.HoomBooking
import org.junit.jupiter.api.Test
import java.time.Duration
import java.time.Instant

internal class HostfullyImporterKtTest {

    @Test
    fun comparePriority_oneInPastAndTheOtherInFuture_pastComesFirst() {
        val clock = FakeClock().freeze()
        val b1 = createBooking(clock.rightNow().minusSeconds(100))
        val b2 = createBooking(clock.rightNow().plusSeconds(100))

        val result = comparePriority(clock, b1, b2)

        assertThat(result).isLessThan(0)
    }

    @Test
    fun comparePriority_oneInPastAndTheOtherInPast_laterComesFirst() {
        val clock = FakeClock().freeze()
        val b1 = createBooking(clock.rightNow().minusSeconds(100))
        val b2 = createBooking(clock.rightNow().minusSeconds(50))

        val result = comparePriority(clock, b1, b2)

        assertThat(result).isGreaterThan(0)
    }

    @Test
    fun comparePriority_oneInFutureAndTheOtherInFuture_earlierComesFirst() {
        val clock = FakeClock().freeze()
        val b1 = createBooking(clock.rightNow().plusSeconds(50))
        val b2 = createBooking(clock.rightNow().plusSeconds(100))

        val result = comparePriority(clock, b1, b2)

        assertThat(result).isLessThan(0)
    }

    @Test
    fun comparePriority_many_success() {
        val clock = FakeClock().freeze()
        val b0 = createBooking(clock.rightNow().minus(Duration.ofMinutes(30)))
        val b1 = createBooking(clock.rightNow().minus(Duration.ofMinutes(20)))
        val b2 = createBooking(clock.rightNow().minus(Duration.ofMinutes(10)))
        val b3 = createBooking(clock.rightNow().plus(Duration.ofMinutes(10)))
        val b4 = createBooking(clock.rightNow().plus(Duration.ofMinutes(20)))
        val b5 = createBooking(clock.rightNow().plus(Duration.ofMinutes(30)))
        val l1 = mutableListOf(b0, b1, b2, b3, b4, b5).shuffled()
        val l2 = mutableListOf(b0, b1, b2, b3, b4, b5)
        val l3 = mutableListOf(b0, b1, b2, b3, b4, b5).reversed()
        val inOrder = mutableListOf(b2, b1, b0, b3, b4, b5)

        val results = arrayOf(l1, l2, l3).map { l ->
            l.sortedWith(Comparator{a, b -> comparePriority(clock, a, b)})
        }

        results.forEach {
            assertThat(it).isEqualTo(inOrder)
        }
    }

    private fun createBooking(startAt: Instant): HoomBooking {
        return HoomBooking(
                id = startAt.toString(),
                startAt = startAt,
                endAt = startAt.plusSeconds(1),
                revenue = null,
                cleaningFee = null,
                realty = null,
                vendorIdHostfully = "vendorIdHostfully",
                importBlobHostfully = null
        )
    }
}