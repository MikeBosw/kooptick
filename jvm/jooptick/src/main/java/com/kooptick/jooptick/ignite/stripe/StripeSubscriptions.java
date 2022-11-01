package com.kooptick.jooptick.ignite.stripe;

import com.google.common.base.Strings;
import com.google.common.collect.ImmutableSet;
import com.stripe.model.Subscription;
import com.stripe.model.SubscriptionItem;

public final class StripeSubscriptions {
  /** Returns the opposite of {@link #isLive(Subscription)}. */
  static boolean isDead(Subscription subscription) {
    return !isLive(subscription);
  }

  /**
   * Returns whether this subscription is either active or trialing. Confirms that at least one
   * "subscription item" exists that is both active and non-deleted.
   */
  static boolean isLive(Subscription subscription) {
    boolean isLiveAtTopLevel =
        ImmutableSet.of("active", "trialing")
            .contains(Strings.nullToEmpty(subscription.getStatus()).strip().toLowerCase());
    boolean hasLiveConstituent =
        subscription.getItems().getData().stream().anyMatch(StripeSubscriptions::isLive);
    return isLiveAtTopLevel && hasLiveConstituent;
  }

  /** Returns whether the subscription item is both active and non-deleted. */
  static boolean isLive(SubscriptionItem i) {
    return Boolean.TRUE.equals(i.getPrice().getActive())
        && !Boolean.TRUE.equals(i.getPrice().getDeleted());
  }

  /** Returns the opposite of {@link #isLive(SubscriptionItem)}. */
  static boolean isDead(SubscriptionItem i) {
    return !isLive(i);
  }
}
