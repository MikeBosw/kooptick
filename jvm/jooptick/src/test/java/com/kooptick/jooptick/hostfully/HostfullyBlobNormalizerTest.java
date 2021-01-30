package com.kooptick.jooptick.hostfully;

import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.truth.Truth8.assertThat;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.SOMEBODY;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.createRequest;

import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.google.common.io.CharStreams;
import com.google.gson.Gson;
import com.google.inject.Injector;
import com.kooptick.jooptick.common.testing.EntityTestSupport;
import com.kooptick.jooptick.entity.Client;
import com.kooptick.jooptick.entity.Realty;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.entity.hostfully.HostfullyImportBlob;
import com.kooptick.jooptick.entity.hostfully.HostfullyOwner;
import com.kooptick.jooptick.entity.hostfully.HostfullyOwnerOrNobody;
import com.kooptick.jooptick.entity.hostfully.HostfullyProperty;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.kooptick.jooptick.ktdb.KtdbTestSupport;
import com.worthworth.scaffold.bootstrap.Modules;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.common.Env;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.URL;
import java.util.Optional;
import java.util.UUID;
import org.jdbi.v3.core.Jdbi;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class HostfullyBlobNormalizerTest {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final HostfullyCredentials REQUEST_DETAILS = new HostfullyCredentials("");
  private Jdbi jdbi;
  private Ktdb.WithKooptian ktdb;
  private Gson gson;
  private HostfullyBlobNormalizer normalizer;

  @BeforeEach
  void setUp() {
    Injector injector = Modules.injector(Env.TEST, App.JOOPTICK);
    jdbi = injector.getInstance(Jdbi.class);
    var ktdbAll = injector.getInstance(Ktdb.class);
    gson = injector.getInstance(Gson.class);
    ktdb = ktdbAll.of(SOMEBODY);
    normalizer = injector.getInstance(HostfullyBlobNormalizer.class);
    jdbi.useHandle(
        h ->
            h.useTransaction(
                handle -> {
                  handle
                      .createUpdate("INSERT INTO kooptian (id, username) VALUES (:id, :username)")
                      .bind("id", SOMEBODY.id())
                      .bind("username", SOMEBODY.username())
                      .execute();
                  handle
                      .createUpdate(
                          """
INSERT INTO import_request (vendor_key, kooptian_id) VALUES (:vendor_key, :kooptian_id::uuid)
""")
                      .bind("vendor_key", REQUEST_DETAILS.apiKey())
                      .bind("kooptian_id", SOMEBODY.id())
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
                    KtdbTestSupport.TABLES_TO_NUKE.forEach(
                        table ->
                            h.createUpdate("DELETE FROM %s WHERE true".formatted(table))
                                .execute())));
  }

  @Test
  void migrate() {
    String blobAsString = getBlobString();
    if (blobAsString == null) {
      return;
    }
    HostfullyImportBlob blob = gson.fromJson(blobAsString, HostfullyImportBlob.class);
    var esplanade = getEsplanadeProperty(blob);
    var renee = getOwner(blob, "61b8d46d-82fe-413a-b0b7-6bc2c6f51bed");
    var jean = getOwner(blob, "47c4a4a1-7e88-469b-be11-e9f13be2cad4");
    HostfullyImportBlob blob1 = withOwnerReplaced(blob, renee, jean);
    HostfullyImportBlob blob2 = withOwnerReplaced(blob, jean, renee);
    normalizer.migrate(createRequest(EntityTestSupport.UUID_0), blob1);
    Optional<Realty> before = Optional.ofNullable(ktdb.getRealtiesHostfully().get(esplanade.id()));
    assertThat(before.flatMap(Realty::client).map(Client::firstName)).hasValue("Jean");

    normalizer.migrate(createRequest(EntityTestSupport.UUID_0), blob2);
    Optional<Realty> result = Optional.ofNullable(ktdb.getRealtiesHostfully().get(esplanade.id()));

    assertThat(result.flatMap(Realty::client).map(Client::firstName)).hasValue("Renee");
  }

  private HostfullyProperty getEsplanadeProperty(HostfullyImportBlob blob) {
    return blob.properties()
        .flatMap(
            properties ->
                properties.stream()
                    .filter(
                        property ->
                            property
                                .blob()
                                .map(
                                    b ->
                                        b.get("name")
                                            .getAsString()
                                            .equalsIgnoreCase("esplanade estate"))
                                .orElse(false))
                    .findFirst())
        .orElseThrow();
  }

  private HostfullyImportBlob withOwnerReplaced(
      HostfullyImportBlob blob, HostfullyOwner renee, HostfullyOwner jean) {
    return blob.withProperties(
        blob.properties()
            .map(
                properties ->
                    properties.stream()
                        .map(
                            property -> {
                              if (property
                                  .owner()
                                  .flatMap(HostfullyOwnerOrNobody::owner)
                                  .map(owner -> owner.id().equals(renee.id()))
                                  .orElse(false)) {
                                return property.withOwner(
                                    new HostfullyOwnerOrNobody(Optional.of(jean)));
                              }
                              return property;
                            })
                        .collect(toImmutableList()))
            .orElse(ImmutableList.of()));
  }

  private HostfullyOwner getOwner(HostfullyImportBlob blob, String s) {
    return blob.owners()
        .flatMap(
            owners ->
                owners.stream()
                    .filter(owner -> owner.id().value().equals(UUID.fromString(s)))
                    .findFirst())
        .orElseThrow();
  }

  private String getBlobString() {
    URL resource = getClass().getClassLoader().getResource("vendor_blob.json.secret");
    if (resource == null) {
      logger.atInfo().log(
          "not testing %s because %s was not found",
          this.normalizer.getClass().getSimpleName(), "vendor_blob");
      return null;
    }
    String blobAsString;
    try (InputStream stream = resource.openStream()) {
      blobAsString = CharStreams.toString(new InputStreamReader(stream));
    } catch (IOException e) {
      logger.atInfo().log(
          "not testing %s because %s could not be read",
          this.normalizer.getClass().getSimpleName(), "vendor_blob");
      return null;
    }
    return blobAsString;
  }
}
