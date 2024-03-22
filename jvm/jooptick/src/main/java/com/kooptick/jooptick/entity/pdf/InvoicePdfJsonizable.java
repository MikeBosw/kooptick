package com.kooptick.jooptick.entity.pdf;

import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.collect.ImmutableList;
import java.math.BigDecimal;
import java.math.RoundingMode;
import javax.annotation.Nullable;

public record InvoicePdfJsonizable(
    String from,
    String to,
    String date,
    @Nullable String logo,
    ImmutableList<LineItemJsonizable> items,
    String unit_cost_header,
    String amount_header,
    @Nullable String currency) {
  public record LineItemJsonizable(
      String name, Integer quantity, Double unit_cost, @Nullable String description) {
    public LineItemJsonizable(InvoicePdf.LineItem item) {
      this(
          item.name(),
          item.quantity(),
          BigDecimal.valueOf(item.unitCostCents())
              .divide(new BigDecimal(100), 2, RoundingMode.HALF_UP)
              .doubleValue(),
          item.description());
    }
  }

  public InvoicePdfJsonizable(InvoicePdf pdf) {
    this(
        pdf.from(),
        pdf.to(),
        pdf.date(),
        pdf.logo(),
        pdf.items().stream().map(LineItemJsonizable::new).collect(toImmutableList()),
        "Total",
        "Subtotal",
        pdf.currency());
  }
}
