package com.kooptick.jooptick.entity.pdf;

import com.google.common.collect.ImmutableList;
import java.util.Optional;

public record InvoicePdf(
    String from, String to, String date, Optional<String> logo, ImmutableList<LineItem> items) {
  public record LineItem(String name, Integer quantity, Integer unitCostCents) {}
}
