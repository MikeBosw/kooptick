package com.kooptick.jooptick.ktdb;

import com.google.common.collect.ImmutableList;

public final class KtdbTestSupport {

  public static final ImmutableList<String> TABLES_TO_NUKE =
      ImmutableList.of(
          "activity_revision",
          "activity",
          "booking_revision",
          "booking",
          "booking_valuation_revision",
          "booking_valuation",
          "import_refresh_history",
          "import_refresh_request",
          "import_request",
          "invoice_activity_revision",
          "invoice_activity",
          "invoice_booking_revision",
          "invoice_booking",
          "invoice_revision",
          "invoice",
          "realty_revision",
          "realty",
          "client_revision",
          "client",
          "hostfully_booking_order_revision",
          "hostfully_booking_order",
          "hostfully_booking_lead_revision",
          "hostfully_booking_lead",
          "hostfully_client_revision",
          "hostfully_client",
          "hostfully_realty_revision",
          "hostfully_realty",
          "kooptian_revision",
          "kooptian",
          "vendor_import_state",
          "time_zone");
}
