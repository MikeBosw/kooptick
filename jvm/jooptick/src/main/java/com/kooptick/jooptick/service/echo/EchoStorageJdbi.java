package com.kooptick.jooptick.service.echo;

import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.collect.ImmutableList;
import com.google.inject.Singleton;
import com.loopathena.scaffold.entity.Echo;
import javax.inject.Inject;
import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.core.qualifier.QualifiedType;
import org.jdbi.v3.json.Json;

@Singleton
final class EchoStorageJdbi implements EchoStorage {

  private final Jdbi jdbi;

  @Inject
  EchoStorageJdbi(Jdbi jdbi) {
    this.jdbi = jdbi;
  }

  @Override
  public void insert(Echo echo) {
    jdbi.useHandle(
        h ->
            h.createUpdate("INSERT INTO echo (blob) VALUES (:echo)")
                .bindByType("echo", echo, QualifiedType.of(Echo.class).with(Json.class))
                .execute());
  }

  @Override
  public ImmutableList<Echo> getAll() {
    return jdbi.withHandle(
        h ->
            h.createQuery("SELECT blob FROM echo ORDER BY created DESC")
                .mapTo(QualifiedType.of(Echo.class).with(Json.class))
                .collect(toImmutableList()));
  }
}
