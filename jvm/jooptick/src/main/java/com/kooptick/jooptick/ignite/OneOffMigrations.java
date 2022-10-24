package com.kooptick.jooptick.ignite;

import static com.google.api.client.util.Preconditions.checkState;
import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.google.inject.Guice;
import com.kooptick.jooptick.entity.hostfully.HostfullyImpBlob;
import com.loopathena.scaffold.common.json.LegacyJsonModule;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.jdbi.v3.core.Jdbi;

@Singleton
final class OneOffMigrations {
  private static final FluentLogger logger = forEnclosingClass();
  public static final String MIGRATION_GSON_OPTIONAL_ADAPTER = "gson_optional_adapter";

  private final Jdbi jdbi;
  private final Gson gson;

  @Inject
  OneOffMigrations(Jdbi jdbi, Gson gson) {
    this.jdbi = jdbi;
    this.gson = gson;
  }

  record VendorBlob(String json, String vendorKey) {}

  public void run() {
    migrateGsonAdapterForOptionalValues();
  }

  private void migrateGsonAdapterForOptionalValues() {
    if (jdbi.withHandle(
        h ->
            h.createQuery(
                        """
SELECT COUNT(*) FROM one_time_migration WHERE migration_name = :migration
""")
                    .bind("migration", MIGRATION_GSON_OPTIONAL_ADAPTER)
                    .mapTo(Long.class)
                    .findOne()
                    .orElseThrow()
                >= 1)) {
      return;
    }
    logger.atInfo().log("begin one-time migration: %s", MIGRATION_GSON_OPTIONAL_ADAPTER);
    ImmutableList<VendorBlob> blobs =
        jdbi.withHandle(
            h ->
                h.createQuery(
                        "SELECT vendor_key, blob::text "
                            + "AS blob "
                            + "FROM vendor_import_state "
                            + "WHERE blob IS"
                            + " NOT NULL")
                    .map(
                        r ->
                            new VendorBlob(
                                r.getColumn("blob", String.class),
                                r.getColumn("vendor_key", String.class)))
                    .collect(toImmutableList()));
    Gson gsonLegacy = Guice.createInjector(new LegacyJsonModule()).getInstance(Gson.class);
    jdbi.useHandle(
        h ->
            h.useTransaction(
                t -> {
                  for (VendorBlob blobAndId : blobs) {
                    HostfullyImpBlob blob =
                        gsonLegacy.fromJson(blobAndId.json, HostfullyImpBlob.class);
                    String newJson = gson.toJson(blob);
                    HostfullyImpBlob blobAnew = gson.fromJson(newJson, HostfullyImpBlob.class);
                    checkState(
                        blobAnew.equals(blob),
                        "migration assert failed: blob parsed via legacy gson != blob parsed via"
                            + " new gson");
                    t.createUpdate(
                            """
UPDATE vendor_import_state SET blob = :json::jsonb WHERE vendor_key = :vendor_key
""")
                        .bind("json", newJson)
                        .bind("vendor_key", blobAndId.vendorKey)
                        .execute();
                  }
                  t.createUpdate(
                          """
INSERT INTO one_time_migration (migration_name, comment) VALUES (
:migration,
'fix to breaking change to how I convert Optional values to and from JSON; updates the vendor_blob'
);
""")
                      .bind("migration", MIGRATION_GSON_OPTIONAL_ADAPTER)
                      .execute();
                }));
    logger.atInfo().log("completed one-time migration: %s", MIGRATION_GSON_OPTIONAL_ADAPTER);
  }
}
