package com.kooptick.jooptick.entity.subscription;

import com.kooptick.jooptick.entity.Kooptian;
import io.soabase.recordbuilder.core.RecordBuilder;
import java.time.Instant;
import java.util.Optional;
import org.jdbi.v3.core.mapper.Nested;

@RecordBuilder
public record KooptianSubscription(
    @Nested Kooptian kooptian,
    /* Not currently used or populated. */
    Optional<Instant> whenLastPaid,
    KooptianSubscriptionTier tierPreferred,
    boolean cancelledByKooptian,
    /* Not currently used or populated. */
    Instant whenPaymentDue,
    Instant whenCreated,
    Optional<KooptianSubscriptionTier> tierLastActivated,
    Optional<KooptianSubscriptionTier> tierActive,
    Optional<String> lastStripeSubscriptionId) {}
