package com.kooptick.jooptick.entity.pdf;

import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.collect.ImmutableList;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Optional;
import javax.annotation.Nullable;

public record InvoicePdfJsonizable(
    String from,
    String to,
    String date,
    @Nullable String logo,
    ImmutableList<LineItemJsonizable> items) {
  public record LineItemJsonizable(String name, Integer quantity, Double unit_cost) {
    public LineItemJsonizable(InvoicePdf.LineItem item) {
      this(
          item.name(),
          item.quantity(),
          new BigDecimal(item.unitCostCents())
              .divide(new BigDecimal(100), RoundingMode.HALF_UP)
              .doubleValue());
    }
  }

  public InvoicePdfJsonizable(InvoicePdf pdf) {
    this(
        pdf.from(),
        pdf.to(),
        pdf.date(),
        pdf.logo().orElse(null),
        pdf.items().stream().map(LineItemJsonizable::new).collect(toImmutableList()));
  }

  public InvoicePdf toCanonical() {
    return new InvoicePdf(
        from,
        to,
        date,
        Optional.ofNullable(logo),
        items.stream()
            .map(
                i ->
                    new InvoicePdf.LineItem(
                        i.name,
                        i.quantity,
                        BigDecimal.valueOf(i.unit_cost)
                            .multiply(BigDecimal.valueOf(100))
                            .intValue()))
            .collect(toImmutableList()));
  }
}
