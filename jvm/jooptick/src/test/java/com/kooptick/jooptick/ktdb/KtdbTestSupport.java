package com.kooptick.jooptick.ktdb;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;
import static com.kooptick.jooptick.common.testing.TestEntities.*;

import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.common.testing.TestEntities;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.entity.imp.ImpSpec;
import com.kooptick.jooptick.entity.imp.ImpSpecId;
import com.loopathena.scaffold.common.time.WallClock;
import java.util.Optional;
import org.jdbi.v3.core.Jdbi;

public final class KtdbTestSupport {
  private static final FluentLogger logger = forEnclosingClass();

  private static final ImmutableList<String> TABLES_TO_NUKE =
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

  public static void nukeTestTables(Jdbi jdbi) {
    if ("true".equals(System.getenv("NO_FAKE_DATA"))) {
      return;
    }
    jdbi.useHandle(
        h ->
            h.useTransaction(
                t ->
                    t.createUpdate(
                            """
                            UPDATE kooptian SET enabled = TRUE, waitlisted = FALSE
                            """)
                        .execute()));
    jdbi.useHandle(
        handle ->
            TABLES_TO_NUKE.forEach(
                table -> {
                  try {
                    handle.createUpdate("DELETE FROM %s WHERE true".formatted(table)).execute();
                  } catch (Exception e) {
                    logger.atSevere().withCause(e).log("could not delete from %s", table);
                  }
                }));
    jdbi.useHandle(
        h ->
            h.useTransaction(
                t ->
                    t.createUpdate(
                            """
                            UPDATE kooptian SET stripe_customer_id = null WHERE id = :kooptian_id
                            """)
                        .bind("kooptian_id", TestEntities.SOMEBODY.id())
                        .execute()));
  }

  public static void insertTestData(Jdbi jdbi, Ktdb ktdb, WallClock clock, Kooptian... more) {
    jdbi.useHandle(
        h ->
            h.useTransaction(
                handle -> {
                  handle
                      .createUpdate("INSERT INTO kooptian (id, username) VALUES (:id, :username)")
                      .bind("id", TestEntities.SOMEBODY.id())
                      .bind("username", TestEntities.SOMEBODY.username())
                      .execute();
                  handle
                      .createUpdate(
                          "INSERT INTO kooptian (id, username, stripe_customer_id) VALUES (:id,"
                              + " :username, :stripe_customer_id)")
                      .bind("id", TestEntities.SOMEBODY_ELSE.id())
                      .bind("username", TestEntities.SOMEBODY_ELSE.username())
                      .bind("stripe_customer_id", TestEntities.STRIPE_CUSTOMER_ID)
                      .execute();
                  ktdb.admin().createRequest(TestEntities.IMPORT_SPEC_1);
                  ktdb.admin().createRequest(TestEntities.IMPORT_SPEC_2);
                  for (Kooptian kooptian : more) {
                    handle
                        .createUpdate("INSERT INTO kooptian (id, username) VALUES (:id, :username)")
                        .bind("id", kooptian.id())
                        .bind("username", kooptian.username())
                        .execute();
                    ktdb.admin()
                        .createRequest(
                            new ImpSpec(
                                new ImpSpecId(kooptian.id()),
                                clock.rightNow(),
                                kooptian,
                                Vendor.HOSTFULLY,
                                Optional.of(HostfullyCredentials.forTest(kooptian.username()))));
                  }
                }));
    ktdb.storeTimeZoneId(TIME_ZONE_ID, LAT, LNG);
    ktdb.of(SOMEBODY).upsertEvent(TestEntities.EVENT_KOOPTIAN);
    ktdb.of(SOMEBODY_ELSE).upsertEvent(TestEntities.EVENT_KOOPTIAN_BENIGN_BUT_WORTH_MENTIONING);
    ktdb.upsertEvent(TestEntities.EVENT_SYSTEM);
  }
}
