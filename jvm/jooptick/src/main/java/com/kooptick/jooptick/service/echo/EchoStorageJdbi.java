package com.kooptick.jooptick.service.echo;

import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.collect.ImmutableList;
import com.google.inject.Singleton;
import com.kooptick.jooptick.entity.Echo;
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
        handle ->
            handle
                .createUpdate("INSERT INTO echo (json) VALUES (:echo)")
                .bindByType("echo", echo, QualifiedType.of(Echo.class).with(Json.class))
                .execute());
  }

  @Override
  public ImmutableList<Echo> getAll() {
    return jdbi.withHandle(
        handle ->
            handle
                .createQuery("SELECT json FROM echo ORDER BY created DESC")
                .mapTo(QualifiedType.of(Echo.class).with(Json.class))
                .collect(toImmutableList()));
  }
}
