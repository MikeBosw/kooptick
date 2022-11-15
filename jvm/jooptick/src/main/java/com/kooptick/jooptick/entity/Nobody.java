package com.kooptick.jooptick.entity;

public enum Nobody implements KooptianOrNot {
  NOBODY;

  @Override
  public boolean isNobody() {
    return true;
  }
}
