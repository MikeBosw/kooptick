package com.kooptick.jooptick.demo;

import static com.kooptick.jooptick.demo.JsonObjectAnonymizer.except;

import com.google.common.collect.BiMap;
import com.google.common.collect.HashBiMap;
import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableSet;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.kooptick.jooptick.entity.TimeZoneResult;
import com.kooptick.jooptick.entity.hostfully.*;
import com.loopathena.scaffold.common.json.ImmutableJsonElement;
import com.loopathena.scaffold.common.json.ImmutableJsonObject;
import com.loopathena.scaffold.common.json.Json;
import com.loopathena.scaffold.common.text.Text;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import javax.inject.Inject;
import javax.inject.Singleton;

/**
 * A deterministic transformer from sensitive data to fake data. By the nature of determinism, it is
 * of course possible to verify whether the transformed data corresponds to a given input, but that
 * input would have to be guessed by brute force.
 */
@Singleton
public class HostfullyBlobAnonymizer {
  private static final WordResource words = new WordResource("words");
  private static final WordResource homeTypes = new WordResource("home-types");
  private static final WordResource firstNames = new WordResource("first-names");
  private static final WordResource lastNames = new WordResource("last-names");

  private final BiMap<String, String> fakeEmailByRealEmail = HashBiMap.create();
  private final JsonObjectAnonymizer anonymizer;

  @Inject
  HostfullyBlobAnonymizer(JsonObjectAnonymizer anonymizer) {
    this.anonymizer = anonymizer;
  }

  private static <T> T fakeNonUnique(Map<T, T> map, T realValue, T fakeValue) {
    return map.compute(
        realValue,
        (ignored, oldValue) -> {
          if (oldValue != null && !oldValue.equals(fakeValue)) {
            throw new IllegalStateException(
                STR."realValue \{realValue} has already been faked to \{oldValue}");
          }
          return fakeValue;
        });
  }

  private static <T> T fakeUnique(BiMap<T, T> map, T realValue, T fakeValue) {
    T prevAssignedTo = map.inverse().get(fakeValue);
    if (prevAssignedTo != null && !prevAssignedTo.equals(realValue)) {
      throw new IllegalStateException(STR."fakeValue \{fakeValue} has already been faked");
    }
    return fakeNonUnique(map, realValue, fakeValue);
  }

  private static String stringOr(ImmutableJsonElement value, String fallback) {
    if (value.isJsonNull()) {
      return fallback;
    }
    if (!value.isPrimitive()) {
      return fallback;
    }
    return value.getAsString();
  }

  private static String stringOr(JsonElement value, String fallback) {
    if (value.isJsonNull()) {
      return fallback;
    }
    if (!value.isJsonPrimitive()) {
      return fallback;
    }
    return value.getAsString();
  }

  public HostfullyImpBlob anonymize(HostfullyImpBlob blob) {
    final var agency = blob.agency().map(this::anonymize);
    final var owners = blob.owners().map(this::anonymize);
    final var properties = blob.properties().map(this::anonymize);
    return new HostfullyImpBlob(agency, properties, owners);
  }

  private ImmutableList<HostfullyProperty> anonymize(ImmutableList<HostfullyProperty> properties) {
    return properties.stream().map(this::anonymize).collect(ImmutableList.toImmutableList());
  }

  @SuppressWarnings("TypeMayBeWeakened")
  private ImmutableSet<HostfullyOwner> anonymize(ImmutableSet<HostfullyOwner> owners) {
    return owners.stream().map(this::anonymize).collect(ImmutableSet.toImmutableSet());
  }

  private HostfullyAgency anonymize(HostfullyAgency agency) {
    final var uid = anonymizer.fakeId(UUID.fromString(agency.id().value()));
    final var streetAddress = "1234 Fake St";
    final var realEmail = agency.blob().get("agencyEmailAddress").getAsString();
    final var emailAddress = fakeEmail(realEmail, "demo@kooptick.com");
    final var blob =
        STR."""
  {
      "address1": "\{
            streetAddress}",
      "agencyEmailAddress": "\{
            emailAddress}",
      "city": "New Orleans",
      "countryCode": "US",
      "currency": "$",
      "currencyCode": "USD",
      "defaultCheckInTime": 16,
      "defaultCheckOutTime": 11,
      "name": "Book NOLA",
      "phoneNumber": "+12345678910",
      "rentalCondition": "",
      "state": "LA",
      "uid": "\{
            uid}",
      "website": "https://booknola.com/",
      "zipCode": "70116"
    }
""";
    return new HostfullyAgency(JsonParser.parseString(blob).getAsJsonObject());
  }

  private HostfullyProperty anonymize(HostfullyProperty property) {
    HostfullyPropertyId id = new HostfullyPropertyId(anonymizer.fakeId(property.id().value()));
    HostfullyLeadsResult leads = anonymize(property.leads());
    HostfullyOrdersResult orders = anonymize(property.orders());
    Optional<HostfullyOwnerOrNobody> owner = property.owner().map(this::anonymize);
    Optional<TimeZoneResult> timeZone = property.timeZone();
    Optional<ImmutableJsonObject> blob = property.blob().map(this::anonymizePropertyBlob);
    return HostfullyProperty.createForTest(id, blob, owner, leads, orders, timeZone);
  }

  private HostfullyOrdersResult anonymize(HostfullyOrdersResult orders) {
    if (!orders.isPresent()) {
      return orders;
    }
    return new HostfullyOrders(
        orders.orElseNoOrders().stream()
            .map(this::anonymize)
            .collect(ImmutableList.toImmutableList()));
  }

  private HostfullyOrder anonymize(HostfullyOrder hostfullyOrder) {
    final var blob = hostfullyOrder.blob().getAsJsonObject();
    anonymizer.anonymizeIds(blob, "uid", "leadUid", "externalOrderId");
    return new HostfullyOrder(blob.getAsJsonObject());
  }

  private HostfullyLeadsResult anonymize(HostfullyLeadsResult leads) {
    if (!leads.isPresent()) {
      return leads;
    }
    return new HostfullyLeads(
        leads.orElseNoLeads().stream()
            .map(this::anonymize)
            .collect(ImmutableList.toImmutableList()));
  }

  private HostfullyLead anonymize(HostfullyLead hostfullyLead) {
    JsonObject blob =
        anonymizer.anonymizeNonNumericFields(
            hostfullyLead.blob().getAsJsonObject(),
            except(
                "firstName",
                "lastName",
                "source",
                "status",
                "preferredCurrency",
                "preferredLocale",
                "countryCode"));
    if (blob.has("firstName")) {
      blob.addProperty(
          "firstName",
          Text.toSentenceCase(firstNames.draw(stringOr(blob.get("firstName"), "Jane"))));
    }
    if (blob.has("lastName")) {
      blob.addProperty(
          "lastName", Text.toSentenceCase(lastNames.draw(stringOr(blob.get("lastName"), "Doe"))));
    }
    return new HostfullyLead(blob);
  }

  private HostfullyOwnerOrNobody anonymize(HostfullyOwnerOrNobody owner) {
    return new HostfullyOwnerOrNobody(owner.owner().map(this::anonymize));
  }

  private HostfullyOwner anonymize(HostfullyOwner owner) {
    final var blob =
        STR."""
{
  "ccs": [],
  "commissionRate": "\{
            owner.blob().get("commissionRate")}",
  "email": "\{
            fakeEmail(owner.blob().get("email").getAsString())}",
  "firstName": "\{
            Text.toSentenceCase(
                firstNames.draw(
                    stringOr(owner.blob().get("firstName"), "Jane")))}",
  "lastName": "\{
            Text.toSentenceCase(
                lastNames.draw(
                    stringOr(
                        owner.blob().get("lastName"), "Doe")))}",
  "phoneNumber": "",
  "uid": "\{
            anonymizer.fakeId(owner.id().value())}"
}
""";
    return new HostfullyOwner(Json.parseImmutable(blob).getAsImmutableJsonObject());
  }

  private String fakeEmail(String realEmail) {
    String fakeEmail;
    {
      final var builder = new StringBuilder("demo+");
      builder.append(firstNames.draw(realEmail)).append(".").append(lastNames.draw(realEmail));
      if (builder.length() > 32) {
        builder.setLength(32);
      }
      fakeEmail = builder.append("@kooptick.com").toString();
    }
    String prevRealEmail = fakeEmailByRealEmail.inverse().get(fakeEmail);
    if (prevRealEmail != null && !prevRealEmail.equals(realEmail)) {
      // if this happens, we need to reduce the probability of collision
      throw new IllegalStateException(
          STR."fake email \{
              fakeEmail} has already been associated with real email \{
              prevRealEmail}, cannot re-associate with \{
              realEmail}");
    }
    return fakeEmail(realEmail, fakeEmail);
  }

  private String fakeEmail(String realEmail, String fakeEmail) {
    return fakeUnique(fakeEmailByRealEmail, realEmail, fakeEmail);
  }

  private ImmutableJsonObject anonymizePropertyBlob(ImmutableJsonObject blob) {
    JsonObject anonymized =
        anonymizer
            .anonymizeNonNumericFields(
                blob.getAsJsonObject(),
                except(
                    "name",
                    "address1",
                    "address2",
                    "countryCode",
                    "currency",
                    "currencySymbol",
                    "state",
                    "type"))
            .getAsJsonObject();
    anonymizer.anonymizeIds(anonymized, "uid", "airBnBID", "externalID", "homeAwayID");
    anonymizer.anonymizeNumbers(anonymized, "latitude", "longitude");
    String streetName = Text.toSentenceCase(words.draw(blob.get("name").getAsString()));
    int streetNumber = Math.abs(streetName.hashCode() % 983);
    String homeType = Text.toSentenceCase(homeTypes.draw(streetName));
    String descriptor = Text.toSentenceCase(words.draw(streetName));
    String address = STR."\{streetNumber} \{streetName}";
    String name = STR."\{descriptor} \{homeType} at \{address} St";
    anonymized.addProperty("name", name);
    anonymized.addProperty("address1", STR."\{address} Street");
    anonymized.addProperty("address2", "");
    return Json.toImmutable(anonymized);
  }
}
