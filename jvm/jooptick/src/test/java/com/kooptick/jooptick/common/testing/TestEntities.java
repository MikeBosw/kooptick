package com.kooptick.jooptick.common.testing;

import com.google.common.collect.ImmutableList;
import com.google.gson.JsonParser;
import com.kooptick.jooptick.entity.*;
import com.kooptick.jooptick.entity.alert.Event;
import com.kooptick.jooptick.entity.hostfully.*;
import com.kooptick.jooptick.entity.imp.*;
import com.kooptick.jooptick.entity.stripe.StripeCustomer;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.json.Json;
import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import java.util.UUID;
import org.jetbrains.annotations.NotNull;

public final class TestEntities {
  public static final String STRIPE_CUSTOMER_ID = "xyz_stripe_id";
  public static final String STRIPE_CHECKOUT_SESSION_ID = "xyz_stripe_checkout_session_id";
  public static final StripeCustomer STRIPE_CUSTOMER = new StripeCustomer(STRIPE_CUSTOMER_ID);
  public static final HostfullyCredentials HOSTFULLY_API_KEY_2 =
      HostfullyCredentials.forTest("hidden");
  public static final Kooptian SOMEBODY_ELSE =
      new Kooptian(
          TestIds.KOOPTIAN_UUID_B,
          "somebody_else",
          "kooptian",
          Optional.empty(),
          true,
          Optional.of(STRIPE_CUSTOMER),
          false);
  public static final ImpSpec IMPORT_SPEC_2 =
      new ImpSpec(
          new ImpSpecId(TestIds.IMPORT_SPEC_UUID_B),
          Instant.EPOCH,
          TestEntities.SOMEBODY_ELSE,
          Vendor.HOSTFULLY,
          Optional.of(TestEntities.HOSTFULLY_API_KEY_2));
  public static final ImpAttempt.Request REFRESH_REQUEST_2 =
      new ImpAttempt.Request(
          new ImpAttempt.RequestId(TestIds.IMPORT_REQ_UUID_B),
          TestEntities.SOMEBODY_ELSE,
          Vendor.HOSTFULLY,
          Optional.of(TestEntities.HOSTFULLY_API_KEY_2),
          ImpAttempt.Origin.KOOPTIAN);
  public static final StripeCustomer STRIPE_CUSTOMER_ALT = new StripeCustomer("xyz_stripe_alt_id");
  public static final Kooptian SOMEBODY =
      new Kooptian(TestIds.KOOPTIAN_UUID_A, "info@booknola.com", "kooptian");
  public static final HostfullyCredentials HOSTFULLY_API_KEY =
      HostfullyCredentials.forTest("secret");
  public static final ImpSpec IMPORT_SPEC_1 =
      new ImpSpec(
          new ImpSpecId(TestIds.IMPORT_SPEC_UUID_A),
          Instant.EPOCH,
          TestEntities.SOMEBODY,
          Vendor.HOSTFULLY,
          Optional.of(TestEntities.HOSTFULLY_API_KEY));
  public static final UUID IMPORT_REQUEST_ID_1 = TestEntities.IMPORT_SPEC_1.id().value();
  public static final ImpAttempt.Request REFRESH_REQUEST =
      new ImpAttempt.Request(
          new ImpAttempt.RequestId(TestIds.IMPORT_REQ_UUID_A),
          TestEntities.SOMEBODY,
          Vendor.HOSTFULLY,
          Optional.of(HOSTFULLY_API_KEY),
          ImpAttempt.Origin.KOOPTIAN);
  public static final Client CLIENT =
      new Client(
          TestIds.CLIENT_UUID_A,
          "Client",
          "Clientson",
          "client.clientson@kooptick.com",
          "",
          "",
          Optional.of(new BigDecimal("0.2")),
          false);
  public static final Client CLIENT_ALT =
      new Client(
          TestIds.CLIENT_UUID_B,
          "Client",
          "Clientson",
          "client.clientson@kooptick.com",
          "",
          "",
          Optional.of(new BigDecimal("0.15")),
          false);
  public static final ZoneId TIME_ZONE = ZoneId.of("America/Chicago");
  public static final Realty REALTY =
      new Realty(
          TestIds.REALTY_UUID_A,
          "somewhere",
          new StreetAddress(
              "some street address, some city",
              "some street address",
              JsonParser.parseString("{}").getAsJsonObject()),
          Optional.of(CLIENT),
          Optional.of(TIME_ZONE),
          Optional.of(125),
          false);

  public static final Realty REALTY_DISABLED =
      new Realty(
          TestIds.REALTY_UUID_A,
          "somewhere",
          new StreetAddress(
              "some street address, some city",
              "some street address",
              JsonParser.parseString("{}").getAsJsonObject()),
          Optional.of(CLIENT),
          Optional.of(TIME_ZONE),
          Optional.of(125),
          true);

  public static final Realty REALTY_B =
      new Realty(
          TestIds.REALTY_UUID_B,
          "somewhere",
          new StreetAddress(
              "some street address, some city",
              "some street address",
              JsonParser.parseString("{}").getAsJsonObject()),
          Optional.of(CLIENT),
          Optional.of(TIME_ZONE),
          Optional.of(125),
          false);

  public static final Realty REALTY_WITH_ALT_OWNER =
      new Realty(
          TestIds.REALTY_UUID_A,
          "somewhere",
          new StreetAddress(
              "some street address, some city",
              "some street address",
              JsonParser.parseString("{}").getAsJsonObject()),
          Optional.of(CLIENT_ALT),
          Optional.of(TIME_ZONE),
          Optional.of(125),
          false);

  public static final Realty REALTY_B_WITH_ALT_OWNER =
      new Realty(
          TestIds.REALTY_UUID_B,
          "somewhere",
          new StreetAddress(
              "some street address, some city",
              "some street address",
              JsonParser.parseString("{}").getAsJsonObject()),
          Optional.of(CLIENT_ALT),
          Optional.of(TIME_ZONE),
          Optional.of(125),
          false);

  public static final Booking BOOKING =
      new Booking(
          TestIds.BOOKING_UUID_A,
          Instant.EPOCH.plus(Duration.of(50 * 365 + 30, ChronoUnit.DAYS)),
          Instant.EPOCH.plus(Duration.of(50 * 365 + 40, ChronoUnit.DAYS)),
          Optional.empty(),
          Optional.empty(),
          "DIRECT_AIRBNB");

  public static final Booking BOOKING_CANCELLED =
      new Booking(
          TestIds.BOOKING_UUID_A,
          Instant.EPOCH.plus(Duration.of(50 * 365 + 30, ChronoUnit.DAYS)),
          Instant.EPOCH.plus(Duration.of(50 * 365 + 40, ChronoUnit.DAYS)),
          "CANCELLED",
          Optional.empty(),
          "DIRECT_AIRBNB");

  public static final Booking BOOKING_ARCHIVED =
      new Booking(
          TestIds.BOOKING_UUID_A,
          Instant.EPOCH.plus(Duration.of(50 * 365 + 30, ChronoUnit.DAYS)),
          Instant.EPOCH.plus(Duration.of(50 * 365 + 40, ChronoUnit.DAYS)),
          "ARCHIVED",
          Optional.empty(),
          "DIRECT_AIRBNB");

  public static final Event EVENT_KOOPTIAN =
      new Event(
          TestIds.EVENT_KOOPTIAN_UUID_A,
          "some alert key",
          Json.parseImmutable("{\"error\": \"wrongness was\"}").toString(),
          Event.Severity.ERROR.asInt,
          Instant.EPOCH,
          Instant.EPOCH,
          Optional.empty(),
          App.JOOPTICK_IGNITE,
          false);

  public static final Event EVENT_KOOPTIAN_BENIGN_BUT_WORTH_MENTIONING =
      new Event(
          TestIds.EVENT_KOOPTIAN_UUID_B,
          "some alert key",
          Json.parseImmutable("{\"error\": \"wrongness was\"}").toString(),
          Event.Severity.BENIGN.asInt,
          Instant.EPOCH,
          Instant.EPOCH,
          Optional.empty(),
          App.JOOPTICK_IGNITE,
          true);

  public static final Event EVENT_SYSTEM =
      new Event(
          TestIds.EVENT_SYSTEM_UUID_A,
          "some alert key",
          Json.parseImmutable("{\"error\": \"wrongness was\"}").toString(),
          Event.Severity.ERROR.asInt,
          Instant.EPOCH,
          Instant.EPOCH,
          Optional.empty(),
          App.JOOPTICK_IGNITE,
          false);
  public static final double LAT = 3.14;
  public static final double LNG = 1.59;
  public static final ZoneId TIME_ZONE_ID = ZoneId.of("Z");

  public static ImpState createInProgressImportState(UUID requestId) {
    String key = HOSTFULLY_API_KEY.uuidOrApiKey();
    return createInProgressImportState(requestId, key);
  }

  @NotNull
  public static ImpState createInProgressImportState(UUID requestId, String key) {
    Optional<HostfullyImpBlob> blob =
        Optional.of(
            new HostfullyImpBlob(
                Optional.of(
                    new HostfullyAgency(
                        JsonParser.parseString(
                                    """
                                    {"uid": "%s"}
                                    """
                                    .formatted(TestIds.HOSTFULLY_AGENCY_UUID_A))
                            .getAsJsonObject())),
                Optional.of(ImmutableList.of(Hostfully.PROPERTY_A, Hostfully.PROPERTY_C)),
                Optional.empty()));
    return new ImpState(
        new ImpSpecId(requestId),
        0L,
        Vendor.HOSTFULLY,
        key,
        ImpStatus.IN_PROGRESS,
        new ImpHistory(ImmutableList.of("because I failed this one time")),
        ImpSuccess.NON_SUCCESS,
        blob,
        new HostfullySummary(blob),
        Optional.of(Instant.EPOCH),
        Optional.of(Instant.EPOCH),
        Instant.EPOCH);
  }

  public static ImpSpec createRequest(UUID id) {
    return new ImpSpec(
        new ImpSpecId(id),
        Instant.now(),
        SOMEBODY,
        Vendor.HOSTFULLY,
        Optional.of(HostfullyCredentials.forTest("")));
  }

  public static ImpState withUpdateTs(ImpState state, Instant lastUpdate) {
    return new ImpState(
        state.requestId(),
        state.version(),
        state.vendor(),
        state.vendorKey(),
        state.status(),
        state.history(),
        state.successness(),
        state.blobFromHostfully(),
        state.hostfullySummary(),
        state.lastVendorFetch(),
        state.lastImpTermination(),
        lastUpdate);
  }

  public static ImpState withTerminationTs(ImpState state, Instant terminationTs) {
    return new ImpState(
        state.requestId(),
        state.version(),
        state.vendor(),
        state.vendorKey(),
        state.status(),
        state.history(),
        state.successness(),
        state.blobFromHostfully(),
        state.hostfullySummary(),
        state.lastVendorFetch(),
        Optional.of(terminationTs),
        state.lastUpdate());
  }

  public static final class Hostfully {
    public static final HostfullyOwner OWNER =
        new HostfullyOwner(
            new HostfullyOwnerId(TestIds.HOSTFULLY_OWNER_UUID_A.toString()),
            Optional.of(new BigDecimal("0.2")),
            Json.toImmutable(
                JsonParser.parseString(
                            """
{"uid": "%s", "commissionRate": 80}
"""
                            .formatted(TestIds.HOSTFULLY_OWNER_UUID_A))
                    .getAsJsonObject()));

    public static final HostfullyOwner OWNER_ALT =
        new HostfullyOwner(
            new HostfullyOwnerId(TestIds.HOSTFULLY_OWNER_UUID_B.toString()),
            Optional.of(new BigDecimal("0.15")),
            Json.toImmutable(
                JsonParser.parseString(
                            """
{"uid": "%s", "commissionRate": 85}
"""
                            .formatted(TestIds.HOSTFULLY_OWNER_UUID_B))
                    .getAsJsonObject()));

    public static final HostfullyOwner OWNER_C =
        new HostfullyOwner(
            new HostfullyOwnerId(TestIds.HOSTFULLY_OWNER_UUID_C.toString()),
            Optional.of(new BigDecimal("0.15")),
            Json.toImmutable(
                JsonParser.parseString(
                            """
{"uid": "%s", "commissionRate": 85}
"""
                            .formatted(TestIds.HOSTFULLY_OWNER_UUID_C))
                    .getAsJsonObject()));

    public static final HostfullyOwner OWNER_D =
        new HostfullyOwner(
            new HostfullyOwnerId(TestIds.HOSTFULLY_OWNER_UUID_D.toString()),
            Optional.of(new BigDecimal("0.15")),
            Json.toImmutable(
                JsonParser.parseString(
                            """
{"uid": "%s", "commissionRate": 85}
"""
                            .formatted(TestIds.HOSTFULLY_OWNER_UUID_D))
                    .getAsJsonObject()));

    public static final HostfullyOwnerOrNobody OWNER_KNOWN =
        new HostfullyOwnerOrNobody(Optional.of(Hostfully.OWNER));

    public static final HostfullyOwnerOrNobody OWNER_KNOWN_ALT =
        new HostfullyOwnerOrNobody(Optional.of(Hostfully.OWNER_ALT));

    public static final HostfullyOwnerOrNobody OWNER_KNOWN_C =
        new HostfullyOwnerOrNobody(Optional.of(Hostfully.OWNER_C));

    public static final HostfullyOwnerOrNobody OWNER_KNOWN_D =
        new HostfullyOwnerOrNobody(Optional.of(Hostfully.OWNER_D));

    public static final HostfullyLead LEAD =
        new HostfullyLead(
            JsonParser.parseString(
                        """
{"uid": "%s", "checkInDate": "2020-12-26", "checkOutDate": "2020-12-26", "source": "DIRECT_AIRBNB"}
"""
                        .formatted(TestIds.HOSTFULLY_LEAD_UUID_A))
                .getAsJsonObject());

    public static final HostfullyLead LEAD_CANCELLED =
        new HostfullyLead(
            JsonParser.parseString(
                        """
{"uid": "%s", "checkInDate": "2020-12-26", "checkOutDate": "2020-12-26", "status": "CANCELLED", "source": "DIRECT_AIRBNB"}
"""
                        .formatted(TestIds.HOSTFULLY_LEAD_UUID_A))
                .getAsJsonObject());

    public static final HostfullyOrder ORDER =
        new HostfullyOrder(
            Optional.of(new HostfullyOrderId(TestIds.HOSTFULLY_ORDER_UUID_A.toString())),
            LEAD.id(),
            Json.parseImmutable(
                        """
{
"uid": "%s",
"leadUid": "%s",
"total": "1,000.00",
"subTotal": "810.10"
}
"""
                        .formatted(TestIds.HOSTFULLY_ORDER_UUID_A, TestIds.HOSTFULLY_LEAD_UUID_A))
                .getAsImmutableJsonObject());

    public static final HostfullyLeadAndOrder LEAD_AND_ORDER =
        new HostfullyLeadAndOrder(LEAD, Optional.of(ORDER));

    public static final HostfullyProperty PROPERTY_A =
        HostfullyProperty.create(
                new HostfullyPropertyId(TestIds.HOSTFULLY_PROPERTY_UUID_A.toString()))
            .withBlob(
                JsonParser.parseString(
                            """
{
  "uid": "%s",
  "name": "some property"
}
"""
                            .formatted(TestIds.HOSTFULLY_PROPERTY_UUID_A))
                    .getAsJsonObject())
            .withLeads(ImmutableList.of(LEAD))
            .withOrders(ImmutableList.of(ORDER))
            .withOwner(OWNER_KNOWN)
            .withTimeZone(new TimeZoneResult(Optional.of(TIME_ZONE)));

    public static final HostfullyProperty PROPERTY_B =
        HostfullyProperty.create(
                new HostfullyPropertyId(TestIds.HOSTFULLY_PROPERTY_UUID_B.toString()))
            .withBlob(
                JsonParser.parseString(
                            """
{
  "uid": "%s",
  "name": "some property"
}
"""
                            .formatted(TestIds.HOSTFULLY_PROPERTY_UUID_B))
                    .getAsJsonObject())
            .withOwner(OWNER_KNOWN)
            .withTimeZone(new TimeZoneResult(Optional.of(TIME_ZONE)));

    public static final HostfullyProperty PROPERTY_C =
        HostfullyProperty.create(
                new HostfullyPropertyId(TestIds.HOSTFULLY_PROPERTY_UUID_C.toString()))
            .withBlob(
                JsonParser.parseString(
                            """
{
  "uid": "%s",
  "name": "some property"
}
"""
                            .formatted(TestIds.HOSTFULLY_PROPERTY_UUID_C))
                    .getAsJsonObject())
            .withLeadsError()
            .withOwner(OWNER_KNOWN)
            .withTimeZone(new TimeZoneResult(Optional.of(TIME_ZONE)));

    public static final HostfullyProperty PROPERTY_WITH_ALT_OWNER =
        PROPERTY_A.withOwner(OWNER_KNOWN_ALT);
  }
}
