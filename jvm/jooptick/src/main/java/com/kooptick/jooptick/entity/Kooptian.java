package com.kooptick.jooptick.entity;

import java.util.Optional;
import java.util.UUID;

public record Kooptian(UUID id, String username, String role, Optional<String> usernameOfClonee) {

  @Override
  public String toString() {
    return "Kooptian \"%s\"".formatted(username);
  }
}
