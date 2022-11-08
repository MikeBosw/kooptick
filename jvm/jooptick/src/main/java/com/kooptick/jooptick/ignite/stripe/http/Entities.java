package com.kooptick.jooptick.ignite.stripe.http;

import com.stripe.model.Product;

final class Entities {
  private Entities() {}

  enum CreatedOrFetched {
    CREATED,
    FETCHED,
  }

  record ProductCreatedOrFetched(Product product, CreatedOrFetched action) {}
}
