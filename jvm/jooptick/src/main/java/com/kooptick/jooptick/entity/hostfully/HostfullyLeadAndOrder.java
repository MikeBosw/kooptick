package com.kooptick.jooptick.entity.hostfully;

import static com.google.common.collect.ImmutableList.toImmutableList;
import static java.util.stream.Collectors.joining;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.Streams;
import com.kooptick.jooptick.entity.hostfully.HostfullyBookingNormalized.HostfullyFee;
import com.loopathena.scaffold.common.json.ImmutableJsonElement;
import com.loopathena.scaffold.common.json.ImmutableJsonObject;
import com.loopathena.scaffold.common.json.Json;
import java.math.BigDecimal;
import java.util.Optional;
import java.util.stream.Stream;

public record HostfullyLeadAndOrder(HostfullyLead lead, Optional<HostfullyOrder> order) {
  /**
   * Hostfully gives us a total and a subTotal for each booking. I don't know a reliable way to get
   * from total to subTotal using the fees they give us. And we only care about the subTotal,
   * apparently - which is to say, the subTotal is how much the guest actually paid before Airbnb
   * and cleaning fees. In order to make the payout math add up without throwing out data (garbage
   * though that data may be), we insert a synthetic mystery fee that gets us from whatever "total"
   * refers to to what they call "subtotal."
   */
  public static final String SYNTHETIC_MYSTERY_FEE = "SYNTHETIC_MYSTERY_FEE";

  private static final ImmutableList<String> TOP_LEVEL_FEES =
      ImmutableList.of(
          "total",
          "subTotal",
          "taxAmount",
          "cleaningFeeAmount",
          "extraGuestFeeAmount",
          "cleaningFeeTaxAmount",
          "cleaningFeeNetAmount",
          "securityDepositAmount");

  private static int dollarStringToAbsCents(ImmutableJsonElement total) {
    return Math.abs(
        new BigDecimal(total.getAsString().replaceAll(",", "").replaceAll("[$]", ""))
            .multiply(BigDecimal.valueOf(100))
            .intValue());
  }

  private static int dollarStringToCents(ImmutableJsonElement total) {
    return new BigDecimal(total.getAsString().replaceAll(",", "").replaceAll("[$]", ""))
        .multiply(BigDecimal.valueOf(100))
        .intValue();
  }

  public HostfullyBookingNormalized normalized() {
    var firstName =
        Optional.ofNullable(lead.blob().getOrDefault("firstName", null))
            .filter(e -> !e.isJsonNull())
            .map(ImmutableJsonElement::getAsString);
    var lastName =
        Optional.ofNullable(lead.blob().getOrDefault("lastName", null))
            .filter(e -> !e.isJsonNull())
            .map(ImmutableJsonElement::getAsString);
    var status =
        Optional.ofNullable(lead.blob().getOrDefault("status", null))
            .filter(e -> !e.isJsonNull())
            .map(ImmutableJsonElement::getAsString);

    var guestPaymentCentsImaginary =
        order
            .flatMap(order -> Optional.ofNullable(order.blob().getOrDefault("total", null)))
            .map(HostfullyLeadAndOrder::dollarStringToAbsCents);
    var guestPaymentCentsActual =
        order
            .flatMap(order -> Optional.ofNullable(order.blob().getOrDefault("subTotal", null)))
            .map(HostfullyLeadAndOrder::dollarStringToAbsCents);
    ImmutableList<HostfullyFee> topLevelFees =
        TOP_LEVEL_FEES.stream()
            .map(
                fee ->
                    order.flatMap(
                        order ->
                            Optional.ofNullable(order.blob().getOrDefault(fee, null))
                                .filter(amount -> !amount.isJsonNull())
                                .map(
                                    amount ->
                                        new HostfullyFee(fee, dollarStringToAbsCents(amount)))))
            .filter(Optional::isPresent)
            .map(Optional::get)
            .filter(fee -> fee.cents() != 0)
            .collect(toImmutableList());
    ImmutableList<HostfullyFee> orderFees =
        order
            .flatMap(order -> Optional.ofNullable(order.blob().getOrDefault("orderFees", null)))
            .map(
                fees ->
                    Streams.stream(fees.getAsImmutableJsonArray())
                        .map(
                            feeObj -> {
                              ImmutableJsonObject fee = feeObj.getAsImmutableJsonObject();
                              ImmutableJsonElement amount = fee.get("amount");
                              return new HostfullyFee(
                                  fee.get("name")
                                      .getAsString()
                                      .chars()
                                      .filter(c -> ((char) c) >= 32 && c < 127)
                                      .mapToObj(c -> String.valueOf((char) c))
                                      .collect(joining()),
                                  amount.isJsonNull() ? 0 : dollarStringToCents(amount));
                            })
                        .collect(toImmutableList()))
            .orElse(ImmutableList.of());
    ImmutableList<HostfullyFee> syntheticFee =
        guestPaymentCentsImaginary
            .flatMap(
                imaginary ->
                    guestPaymentCentsActual.map(
                        actual -> new HostfullyFee(SYNTHETIC_MYSTERY_FEE, imaginary - actual)))
            .stream()
            .collect(toImmutableList());
    String checkInDate = Json.from(lead().blob()).getString("checkInDate").orElseThrow();
    String checkOutDate = Json.from(lead().blob()).getString("checkOutDate").orElseThrow();
    HostfullyFee sumOfOrderFees =
        new HostfullyFee(
            "regulatoryAndPlatformFees",
            orderFees.stream().map(HostfullyFee::cents).reduce(Integer::sum).orElse(0));
    String platform = Json.from(lead().blob()).getString("source").orElse("");
    return new HostfullyBookingNormalized(
        checkInDate,
        checkOutDate,
        new HostfullyBookingNormalized.HostfullyGuest(firstName, lastName),
        status,
        guestPaymentCentsImaginary,
        Streams.concat(
                syntheticFee.stream(),
                topLevelFees.stream(),
                orderFees.stream(),
                Stream.of(sumOfOrderFees))
            .collect(toImmutableList()),
        platform);
  }
}
