package com.kooptick.jooptick.ktdb;

import com.google.common.collect.ImmutableList;

public final class KtdbTestSupport {

  public static final ImmutableList<String> TABLES_TO_NUKE =
      ImmutableList.of(
          "activity_revision",
          "activity",
          "booking_revision",
          "booking",
          "import_refresh_history",
          "import_refresh_request",
          "import_request",
          "invoice_activity_revision",
          "invoice_activity",
          "invoice_booking_revision",
          "invoice_booking",
          "invoice_email",
          "invoice_revision",
          "invoice",
          "booking_valuation_revision",
          "booking_valuation",
          "invoice_valuation_revision",
          "invoice_valuation",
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
          "req_rep_history",
          "event",
          "kooptian_revision",
          "kooptian_subscription_revision",
          "kooptian_subscription",
          "webhook_stripe",
          "webhook_stripe_customer",
          "stripe_checkout_session",
          "blob_upload_download_url",
          "raw_json_kooptian",
          "raw_json",
          "kooptian",
          "vendor_import_state",
          "time_zone");
}
