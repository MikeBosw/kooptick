package com.kooptick.jooptick.entity.pdf;

import com.google.common.collect.ImmutableList;
import javax.annotation.Nullable;

public record InvoicePdf(
    String from,
    String to,
    String date,
    String logo,
    ImmutableList<LineItem> items,
    @Nullable String currency) {
  public record LineItem(
      String name, Integer quantity, Double unitCostCents, @Nullable String description) {}
}
