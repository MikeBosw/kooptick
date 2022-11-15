package com.kooptick.jooptick.entity;

public sealed interface KooptianOrNot permits Kooptian, Nobody {
  boolean isNobody();
}
