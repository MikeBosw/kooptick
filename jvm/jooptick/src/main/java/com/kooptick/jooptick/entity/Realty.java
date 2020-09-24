package com.kooptick.jooptick.entity;

import java.util.Optional;
import java.util.UUID;

public record Realty(UUID id, String name, StreetAddress address, Optional<Client> client) {}
