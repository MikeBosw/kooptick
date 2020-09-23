package com.kooptick.jooptick.entity;

import java.util.Optional;

public record Realty(RealtyId id, String name, StreetAddress address, Optional<Client> client) {}
