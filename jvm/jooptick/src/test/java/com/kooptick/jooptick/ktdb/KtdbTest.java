package com.kooptick.jooptick.ktdb;

import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.google.common.truth.Truth.assertThat;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableSet;
import com.google.gson.JsonParser;
import com.google.inject.Injector;
import com.kooptick.jooptick.bootstrap.Modules;
import com.kooptick.jooptick.common.App;
import com.kooptick.jooptick.common.Env;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyAgency;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.hostfully.entity.ImportBlobHostfully;
import com.kooptick.jooptick.integration.entity.ImportRequestId;
import com.kooptick.jooptick.integration.entity.ImportRequestState;
import com.kooptick.jooptick.integration.entity.ImportState;
import com.kooptick.jooptick.integration.entity.ImportStatus;
import com.kooptick.jooptick.integration.entity.ImportSuccess;
import java.util.Optional;
import java.util.UUID;
import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.core.qualifier.QualifiedType;
import org.jdbi.v3.json.Json;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class KtdbTest {

  private static final HostfullyCredentials REQUEST_DETAILS = new HostfullyCredentials("apiKey");
  private static final ImmutableList<String> LIST_OF_FAILURES =
      ImmutableList.of("because I failed this one time");
  private static Ktdb ktdb;
  private static Jdbi jdbi;
  private String kooptianId;
  private UUID requestId;

  private static final ImmutableList<String> TABLES =
      ImmutableList.of(
          "hostfully_booking_lead_revision",
          "hostfully_booking_lead",
          "hostfully_booking_order_revision",
          "hostfully_booking_order",
          "hostfully_client_revision",
          "hostfully_client",
          "hostfully_realty_revision",
          "hostfully_realty",
          "activity_revision",
          "activity",
          "booking_revision",
          "booking",
          "import_state",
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
          "kooptian_revision",
          "kooptian");

  @BeforeAll
  static void beforeAll() {
    Injector injector = Modules.injector(Env.TEST, App.JOOPTICK);
    ktdb = injector.getInstance(Ktdb.class);
    jdbi = injector.getInstance(Jdbi.class);
  }

  private static ImportState createImportState(UUID requestId) {
    return new ImportState(
        new ImportRequestId(requestId),
        0,
        Vendor.HOSTFULLY,
        ImportStatus.IN_PROGRESS,
        LIST_OF_FAILURES,
        ImportSuccess.NON_SUCCESS,
        Optional.of(
            new ImportBlobHostfully(
                Optional.of(
                    new HostfullyAgency(
                        JsonParser.parseString(
                                """
                            {"uid": "anAgencyUid"}
                            """)
                            .getAsJsonObject())),
                Optional.empty())));
  }

  @Test
  void test_updateState_success() {
    assertThat(
            ktdb.getLiveImports().stream()
                .map(ImportRequestState::state)
                .map(ImportState::status)
                .collect(toImmutableSet()))
        .containsExactlyElementsIn(ImmutableSet.of(ImportStatus.NOT_YET_STARTED));
    final ImportState expected = createImportState(requestId);

    ktdb.updateImport(expected);

    final ImmutableSet<ImportState> result =
        ktdb.getLiveImports().stream().map(ImportRequestState::state).collect(toImmutableSet());
    assertThat(result).containsExactlyElementsIn(ImmutableSet.of(expected));
  }

  @Test
  void test_updateState_successThenFailure_succeededEverFieldIsStillTrue() {
    assertThat(
            ktdb.getLiveImports().stream()
                .map(ImportRequestState::state)
                .map(ImportState::status)
                .collect(toImmutableSet()))
        .containsExactlyElementsIn(ImmutableSet.of(ImportStatus.NOT_YET_STARTED));
    final ImportState success =
        createImportState(requestId).withStatus(ImportSuccess.SUCCESS, ImportStatus.TERMINATED);
    final ImportState failure =
        createImportState(requestId).withStatus(ImportSuccess.NON_SUCCESS, ImportStatus.TERMINATED);

    ktdb.updateImport(success);
    ktdb.updateImport(failure);

    var result =
        jdbi.withHandle(
            h ->
                h
                    .createQuery(
                        """
SELECT succeeded_ever FROM import_state WHERE import_request_id = :request_id
""")
                    .bind("request_id", requestId)
                    .mapTo(Boolean.class)
                    .stream()
                    .findFirst()
                    .orElseThrow());

    assertThat(result).isTrue();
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
                              QualifiedType.of(HostfullyCredentials.class).with(Json.class))
                          .bind("kooptian_id", kooptianId)
                          .executeAndReturnGeneratedKeys("id")
                          .mapTo(UUID.class)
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
                h ->
                    TABLES.forEach(
                        table ->
                            h.createUpdate("DELETE FROM %s WHERE true".formatted(table))
                                .execute())));
  }
}
