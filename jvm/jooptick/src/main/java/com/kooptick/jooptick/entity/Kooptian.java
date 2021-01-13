package com.kooptick.jooptick.entity;

import java.util.UUID;

public record Kooptian(UUID id, String username, String role) {

  @Override
  public String toString() {
    return "Kooptian \"%s\"".formatted(username);
  }
}
