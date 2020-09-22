package com.kooptick.jooptick.scheduler;

import static org.junit.jupiter.api.Assertions.*;

import com.google.inject.Injector;
import com.kooptick.jooptick.bootstrap.Modules;
import com.kooptick.jooptick.common.Env;
import com.kooptick.jooptick.scheduler.entity.ImportCredentials;
import com.kooptick.jooptick.scheduler.entity.ImportCredentialsHostfully;
import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.core.qualifier.QualifiedType;
import org.jdbi.v3.json.Json;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;

class IntegrationSchedulerJdbiTest {
  private static final ImportCredentials REQUEST_DETAILS = new ImportCredentialsHostfully("apiKey");
  private static IntegrationSchedulerJdbi scheduler;
  private static Jdbi jdbi;
  private String kooptianId;

  @BeforeAll
  static void beforeAll() {
    Injector injector = Modules.injector(Env.TEST);
    scheduler = injector.getInstance(IntegrationSchedulerJdbi.class);
    jdbi = injector.getInstance(Jdbi.class);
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
                  handle
                      .createUpdate(
                          """
INSERT INTO import_request (blob, kooptian_id) VALUES (:blob, :kooptian_id)
""")
                      .bindByType(
                          "blob",
                          REQUEST_DETAILS,
                          QualifiedType.of(ImportCredentialsHostfully.class).with(Json.class))
                      .bind("kooptian_id", kooptianId)
                      .executeAndReturnGeneratedKeys("id");
                }));
  }

  @AfterEach
  void tearDown() {
    jdbi.useHandle(
        h ->
            h.useTransaction(
                handle -> {
                  handle.createUpdate("TRUNCATE kooptian_revision");
                  handle.createUpdate("TRUNCATE kooptian");
                  handle.createUpdate("TRUNCATE import_state");
                  handle.createUpdate("TRUNCATE import_request");
                }));
  }
}
