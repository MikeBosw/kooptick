package com.kooptick.fick.common.random;

public interface Random {
  double random();

  default double randomInRange(double minInclusive, double maxInclusive) {
    return Math.round(this.random() * (maxInclusive - minInclusive) + minInclusive);
  }
}
