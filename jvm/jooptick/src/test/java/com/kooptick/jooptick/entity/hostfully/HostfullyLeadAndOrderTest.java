package com.kooptick.jooptick.entity.hostfully;

import static com.google.common.truth.Truth.assertThat;
import static com.kooptick.jooptick.entity.hostfully.HostfullyLeadAndOrder.SYNTHETIC_MYSTERY_FEE;

import com.google.gson.JsonParser;
import com.kooptick.jooptick.entity.hostfully.HostfullyBookingNormalized.HostfullyFee;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class HostfullyLeadAndOrderTest {

  private static final String LEAD_BLOB =
      """
        {
          "uid": "c920a454-dcd7-4891-a9cb-76b11fb8a2ca",
          "city": null,
          "email": "",
          "notes": null,
          "state": null,
          "booked": "2020-12-18 02:24",
          "source": "DIRECT_AIRBNB",
          "status": "ARCHIVED",
          "lastName": "Hay",
          "leadType": null,
          "petCount": 0,
          "firstName": "Joe",
          "adultCount": 1,
          "checkInDate": "2020-12-26",
          "phoneNumber": "+13202127369",
          "propertyUid": "fea3c2c8-754a-4267-a5c9-0d309629ba3c",
          "checkOutDate": "2021-01-10",
          "childrenCount": 0,
          "preferredLocale": "en",
          "externalBookingID": "HMNZYMRTDA",
          "preferredCurrency": "USD"
        }
""";

  private static final String ORDER_BLOB =
      """
        {
            "uid": "8aa1bb19-00a9-4e90-b937-c141c0cdbbc4",
            "total": "1,250.72",
            "balance": "0.00",
            "leadUid": "c920a454-dcd7-4891-a9cb-76b11fb8a2ca",
            "currency": "USD",
            "subTotal": "945.00",
            "orderFees": [
              {
                "name": "Short Term Rental Tax (New Orleans)",
                "amount": "9.45"
              },
              {
                "name": "Accommodations Tax (New Orleans)",
                "amount": "47.25"
              },
              {
                "name": "General Sales and Use Tax (New Orleans)",
                "amount": "0.00"
              },
              {
                "name": "General Sales and Use Tax (Louisiana)",
                "amount": "42.05"
              },
              {
                "name": "Hotel Daily Fee (New Orleans)",
                "amount": "0.00"
              },
              {
                "name": "General Sales and Use Tax (New Orleans)",
                "amount": "0.00"
              },
              {
                "name": "Lodging Tax (New Orleans)",
                "amount": "0.00"
              },
              {
                "name": "Accommodations Tax (New Orleans)",
                "amount": "0.00"
              },
              {
                "name": "Fee (New Orleans)",
                "amount": "15.00"
              },
              {
                "name": "Short Term Rental Tax (New Orleans)",
                "amount": "63.79"
              },
              {
                "name": "Hotel Daily Fee (New Orleans)",
                "amount": "7.50"
              },
              {
                "name": "General Sales and Use Tax (Louisiana)",
                "amount": "0.00"
              },
              {
                "name": "General Sales and Use Tax (New Orleans)",
                "amount": "0.00"
              },
              {
                "name": "General Sales and Use Tax (Louisiana)",
                "amount": "6.23"
              },
              {
                "name": "Short Term Rental Tax (New Orleans)",
                "amount": "0.00"
              },
              {
                "name": "Lodging Tax (New Orleans)",
                "amount": "0.00"
              },
              {
                "name": "Lodging Tax (New Orleans)",
                "amount": "0.00"
              },
              {
                "name": "Accommodations Tax (New Orleans)",
                "amount": "7.00"
              },
              {
                "name": "Airbnb Host Service Fee",
                "amount": "-32.55"
              }
            ],
            "taxAmount": "1.53",
            "baseAmount": "945.00",
            "channelCommission": 0,
            "cleaningFeeAmount": null,
            "extraGuestFeeAmount": "0.00",
            "cleaningFeeTaxAmount": null,
            "securityDepositAmount": "0.00"
        }
""";

  HostfullyLead LEAD = new HostfullyLead(JsonParser.parseString(LEAD_BLOB).getAsJsonObject());
  HostfullyOrder ORDER = new HostfullyOrder(JsonParser.parseString(ORDER_BLOB).getAsJsonObject());

  @Test
  void normalized() {
    HostfullyLeadAndOrder raw = new HostfullyLeadAndOrder(LEAD, Optional.of(ORDER));

    HostfullyBookingNormalized result = raw.normalized();

    // 19 order fees, 4 top-level fees (taxAmount, subTotal, total, regulatorAndPlatformFees),
    // and the synthetic fee
    assertThat(result.fees()).hasSize(19 + 4 + 1);
    assertThat(result.fees().contains(new HostfullyFee(SYNTHETIC_MYSTERY_FEE, 125072 - 94500)));
    assertThat(result.fees().contains(new HostfullyFee("Airbnb Host Service Fee", 3255)));
  }
}
