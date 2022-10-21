package com.kooptick.jooptick.entity;

import java.util.Optional;
import java.util.UUID;
import org.jdbi.v3.core.mapper.reflect.ColumnName;
import org.jdbi.v3.core.mapper.reflect.JdbiConstructor;

public record Kooptian(
    UUID id,
    String username,
    String role,
    @ColumnName("test__username_of_kooptian_whose_vendor_data_to_clone")
        Optional<String> usernameOfClonee,
    boolean enabled) {
  @JdbiConstructor
  public Kooptian {}

  @Override
  public String toString() {
    return "Kooptian \"%s\"".formatted(username);
  }
}
