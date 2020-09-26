package com.kooptick.jooptick.ktdb;

import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.google.common.truth.Truth.assertThat;

import com.google.common.collect.ImmutableSet;
import com.google.inject.Injector;
import com.kooptick.jooptick.bootstrap.Modules;
import com.kooptick.jooptick.common.App;
import com.kooptick.jooptick.common.Env;
import com.kooptick.jooptick.common.testing.EntityTestSupport;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.integration.entity.ImportRequestState;
import com.kooptick.jooptick.integration.entity.ImportState;
import com.kooptick.jooptick.integration.entity.ImportStatus;
import com.kooptick.jooptick.integration.entity.ImportSuccess;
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
  private static Ktdb ktdb;
  private static Jdbi jdbi;
  private String kooptianId;
  private UUID requestId;

  @BeforeAll
  static void beforeAll() {
    Injector injector = Modules.injector(Env.TEST, App.JOOPTICK);
    ktdb = injector.getInstance(Ktdb.class);
    jdbi = injector.getInstance(Jdbi.class);
  }

  @Test
  void test_updateState_success() {
    assertThat(
            ktdb.getLiveImports().stream()
                .map(ImportRequestState::state)
                .map(ImportState::status)
                .collect(toImmutableSet()))
        .containsExactlyElementsIn(ImmutableSet.of(ImportStatus.NOT_YET_STARTED));
    final ImportState expected = EntityTestSupport.createImportState(requestId);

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
        EntityTestSupport.createImportState(requestId)
            .withStatus(ImportSuccess.SUCCESS, ImportStatus.TERMINATED);
    final ImportState failure =
        EntityTestSupport.createImportState(requestId)
            .withStatus(ImportSuccess.NON_SUCCESS, ImportStatus.TERMINATED);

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
                    KtdbTestSupport.TABLES.forEach(
                        table ->
                            h.createUpdate("DELETE FROM %s WHERE true".formatted(table))
                                .execute())));
  }
}
