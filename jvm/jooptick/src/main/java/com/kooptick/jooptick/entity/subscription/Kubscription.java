package com.kooptick.jooptick.entity.subscription;

import com.kooptick.jooptick.entity.Kooptian;
import io.soabase.recordbuilder.core.RecordBuilder;
import java.time.Instant;
import java.util.Optional;
import org.jdbi.v3.core.mapper.Nested;

@RecordBuilder
public record Kubscription(
    @Nested Kooptian kooptian,
    /* Not currently used or populated. */
    Optional<Instant> whenLastPaid,
    KubscriptionTier tierPreferred,
    boolean cancelledByKooptian,
    /* Not currently used or populated. */
    Instant whenPaymentDue,
    Instant whenCreated,
    Optional<KubscriptionTier> tierLastActivated,
    Optional<KubscriptionTier> tierActive,
    Optional<String> lastStripeSubscriptionItemId) {}
