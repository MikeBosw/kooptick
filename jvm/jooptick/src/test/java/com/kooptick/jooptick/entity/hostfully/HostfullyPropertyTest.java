package com.kooptick.jooptick.entity.hostfully;

import static com.google.common.truth.Truth.assertThat;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.Lists;
import com.google.gson.Gson;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.kooptick.jooptick.common.testing.TestEntities;
import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.Env;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

public class HostfullyPropertyTest {
  Gson gson;

  @BeforeEach
  void setUp() {
    gson = Modules.injector(Env.TEST, App.CLI_TOOL).getInstance(Gson.class);
  }

  @Test
  public void serialization_thereAndBack_success() {
    String[] leads = new String[] {"present", "unfetched", "unsuccessful"};
    String[] orders = new String[] {"present", "unfetched", "unsuccessful"};
    List<LeadOrder> cases = Lists.newArrayList();
    for (String lead : leads) {
      for (String order : orders) {
        cases.add(new LeadOrder(lead, order));
      }
    }
    List<HostfullyProperty> properties = cases.stream().map(this::toProperty).toList();
    for (int i = 0; i < properties.size(); i++) {
      for (int j = 0; j < properties.size(); j++) {
        if (i == j) {
          continue;
        }
        assertThat(properties.get(i)).isNotEqualTo(properties.get(j));
      }
    }

    List<HostfullyProperty> results =
        properties.stream()
            .map(property -> gson.fromJson(gson.toJson(property), HostfullyProperty.class))
            .toList();

    assertThat(results).containsExactlyElementsIn(properties).inOrder();
  }

  private HostfullyProperty toProperty(LeadOrder leadOrder) {
    var uid = new HostfullyPropertyId(Constants.PROPERTY_BLOB.get("uid").getAsString());
    HostfullyProperty property;
    {
      HostfullyProperty init = HostfullyProperty.create(uid).withBlob(Constants.PROPERTY_BLOB);
      property =
          switch (leadOrder.lead) {
            case "present" -> init.withLeads(ImmutableList.of(TestEntities.Hostfully.LEAD));
            case "unfetched" -> init;
            case "unsuccessful" -> init.withLeadsError();
            default -> throw new IllegalArgumentException();
          };
    }
    return switch (leadOrder.order) {
      case "present" -> property.withOrders(ImmutableList.of(TestEntities.Hostfully.ORDER));
      case "unfetched" -> property;
      case "unsuccessful" -> property.withOrdersError();
      default -> throw new IllegalArgumentException();
    };
  }

  record LeadOrder(String lead, String order) {}

  private static class Constants {
    private static final String PROPERTY_JSON =
        """
{
  "acceptBookingRequest": false,
  "acceptInstantBook": false,
  "address1": "1821 South Rampart Street",
  "address2": "",
  "airBnBID": null,
  "areaSize": 0,
  "areaSizeUnit": "SQUARE_METERS",
  "availabilityCalendarUrl": "https://platform.hostfully.com/calendar/21057.ics?itp=1",
  "baseDailyRate": 70,
  "baseGuests": 6,
  "bathrooms": "2",
  "bedCount": 0,
  "bedTypes": {
    "airMattress": 0,
    "bunkBed": 0,
    "crib": 0,
    "doubleBed": 1,
    "floorMattress": 0,
    "futonBed": 0,
    "hammockBed": 0,
    "kingBed": 0,
    "queenBed": 2,
    "singleBed": 0,
    "sofaBed": 0,
    "toddlerBed": 0,
    "waterBed": 0
  },
  "bedrooms": 3,
  "bookingLeadTime": 24,
  "bookingWindow": 180,
  "bookingWindowAfterCheckout": -1,
  "cancellationPolicy": "Strict",
  "city": "New Orleans",
  "cleaningFeeAmount": 100,
  "countryCode": "US",
  "createdDate": 1555795469000,
  "currency": "USD",
  "currencySymbol": "$",
  "defaultCheckinTime": 16,
  "defaultCheckoutTime": 11,
  "externalID": "",
  "extraGuestFee": 50,
  "flipkeyID": null,
  "floor": 0,
  "fullPaymentTiming": 0,
  "guideBookUrl": null,
  "homeAwayID": null,
  "isActive": false,
  "latitude": 29.939545,
  "longitude": -90.082031,
  "maximumGuests": 6,
  "maximumStay": 0,
  "minimumStay": 2,
  "minimumWeekendStay": 2,
  "name": "The Rampart Residence",
  "panoramicDataUrl": null,
  "percentUponReservation": 100,
  "picture": "https://orbirental-images.s3.amazonaws.com/bc19e98f-4288-47aa-8414-ce465674f0c5",
  "postalCode": "70113",
  "pricingRules": {
    "decreaseRate": 0,
    "decreaseRateHigherBound": 0,
    "increaseRate": 0,
    "increaseRateLowerBound": 0
  },
  "propertyURL": "https://platform.hostfully.com/vacation-rental-property/21057/the-rampart-residence",
  "rentalCondition": null,
  "rentalLicenseNumber": "17STR-18640",
  "rentalLicenseNumberExpirationDate": null,
  "reviews": {
    "average": null,
    "total": 0
  },
  "securityDepositAmount": 500,
  "state": "LA",
  "taxationRate": 8.45,
  "turnOverDays": 0,
  "type": "HOUSE",
  "uid": "ba877536-b5f1-40e0-af9d-ca47ebdfa722",
  "webLink": "https://platform.hostfully.com/vacation-rental-property/21057/3-bedroom-gem-steps-to-st.-charles-streetcar-line%21",
  "weekEndRatePercentAdjustment": 0,
  "wifiNetwork": "",
  "wifiPassword": ""
}
""";

    private static final JsonObject PROPERTY_BLOB =
        JsonParser.parseString(PROPERTY_JSON).getAsJsonObject();
  }
}
