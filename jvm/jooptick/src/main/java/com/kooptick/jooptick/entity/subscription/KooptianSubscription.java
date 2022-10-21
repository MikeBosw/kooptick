package com.kooptick.jooptick.entity.subscription;

import com.kooptick.jooptick.entity.Kooptian;
import io.soabase.recordbuilder.core.RecordBuilder;
import java.time.Instant;
import org.jdbi.v3.core.mapper.Nested;

@RecordBuilder
public record KooptianSubscription(
    @Nested Kooptian kooptian,
    Instant whenLastPaid,
    KooptianSubscriptionTier tierPreferred,
    boolean cancelledByKooptian,
    Instant whenPaymentDue,
    Instant whenCreated,
    Integer centsLastPaid,
    KooptianSubscriptionTier tierCurrentlyActive) {}
