package com.kooptick.jooptick.entity.pdf;

import com.google.common.collect.ImmutableList;

public record InvoicePdf(
    String from, String to, String date, String logo, ImmutableList<LineItem> items) {
  public record LineItem(String name, Integer quantity, Double unitCostCents) {}
}
