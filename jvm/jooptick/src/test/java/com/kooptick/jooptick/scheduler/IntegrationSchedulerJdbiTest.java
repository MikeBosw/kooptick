package com.kooptick.jooptick.scheduler;

import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.google.common.truth.Truth.assertThat;

import com.google.common.collect.ImmutableSet;
import com.google.inject.Injector;
import com.kooptick.jooptick.bootstrap.Modules;
import com.kooptick.jooptick.common.Env;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.scheduler.entity.ImportBlobHostfully;
import com.kooptick.jooptick.scheduler.entity.ImportCredentialsHostfully;
import com.kooptick.jooptick.scheduler.entity.ImportRequestId;
import com.kooptick.jooptick.scheduler.entity.ImportRequestState;
import com.kooptick.jooptick.scheduler.entity.ImportState;
import com.kooptick.jooptick.scheduler.entity.ImportStatus;
import java.util.Optional;
import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.core.qualifier.QualifiedType;
import org.jdbi.v3.json.Json;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class IntegrationSchedulerJdbiTest {
  private static final ImportCredentialsHostfully REQUEST_DETAILS =
      new ImportCredentialsHostfully("apiKey");
  private static IntegrationSchedulerJdbi scheduler;
  private static Jdbi jdbi;
  private String kooptianId;
  private String requestId;

  @BeforeAll
  static void beforeAll() {
    Injector injector = Modules.injector(Env.TEST);
    scheduler = injector.getInstance(IntegrationSchedulerJdbi.class);
    jdbi = injector.getInstance(Jdbi.class);
  }

  @Test
  void test_updateState_success() {
    assertThat(
            scheduler.getAllRequestState().stream()
                .map(ImportRequestState::state)
                .map(ImportState::status)
                .collect(toImmutableSet()))
        .containsExactlyElementsIn(ImmutableSet.of(ImportStatus.NOT_YET_STARTED));
    final ImportState expected =
        new ImportState(
            new ImportRequestId(requestId),
            Vendor.HOSTFULLY,
            ImportStatus.IN_PROGRESS,
            Optional.of(
                new ImportBlobHostfully(
                    Optional.of("agencyUid"), Optional.of("leads"), Optional.of("orders"))));
    scheduler.updateState(expected);

    final ImmutableSet<ImportState> result =
        scheduler.getAllRequestState().stream()
            .map(ImportRequestState::state)
            .collect(toImmutableSet());

    assertThat(result).containsExactlyElementsIn(ImmutableSet.of(expected));
  }

  @BeforeEach
  void setUp() {
    jdbi.useHandle(
        h ->
            h.useTransaction(
                handle -> {
                  this.kooptianId =
                      handle
                          .createUpdate("INSERT INTO kooptian (username) VALUES ('somebody')")
                          .executeAndReturnGeneratedKeys("id")
                          .mapTo(String.class)
                          .stream()
                          .findFirst()
                          .orElseThrow();
                  this.requestId =
                      handle
                          .createUpdate(
                              """
INSERT INTO import_request (blob, kooptian_id) VALUES (:blob, :kooptian_id::uuid)
""")
                          .bindByType(
                              "blob",
                              REQUEST_DETAILS,
                              QualifiedType.of(ImportCredentialsHostfully.class).with(Json.class))
                          .bind("kooptian_id", kooptianId)
                          .executeAndReturnGeneratedKeys("id")
                          .mapTo(String.class)
                          .stream()
                          .findFirst()
                          .orElseThrow();
                }));
  }

  @AfterEach
  void tearDown() {
    jdbi.useHandle(
        handle ->
            handle.useTransaction(
                h -> {
                  h.createUpdate("DELETE FROM import_state WHERE blob IS NOT NULL").execute();
                  h.createUpdate("DELETE FROM import_request WHERE id IS NOT NULL").execute();
                  h.createUpdate("DELETE FROM kooptian_revision WHERE id IS NOT NULL").execute();
                  h.createUpdate("DELETE FROM kooptian WHERE id IS NOT NULL").execute();
                }));
  }
}
