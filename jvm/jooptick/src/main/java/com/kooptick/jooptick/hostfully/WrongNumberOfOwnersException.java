package com.kooptick.jooptick.hostfully;

import com.google.gson.JsonArray;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.hostfully.HostfullyProperty;

public final class WrongNumberOfOwnersException extends Exception {

  private final Kooptian kooptian;
  private final HostfullyProperty property;
  private final JsonArray owners;

  public WrongNumberOfOwnersException(
      Kooptian kooptian, HostfullyProperty property, JsonArray owners) {
    super("%s has %s owner(s); should have <= 1: %s".formatted(kooptian, owners.size(), owners));
    this.kooptian = kooptian;
    this.property = property;
    this.owners = owners;
  }

  public Kooptian getKooptian() {
    return kooptian;
  }

  public HostfullyProperty getProperty() {
    return property;
  }

  public JsonArray getOwners() {
    return owners;
  }
}
