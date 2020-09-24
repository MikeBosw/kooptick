package com.kooptick.jooptick.entity;

import java.util.UUID;

public record Client(
    UUID id,
    String firstName,
    String lastName,
    String email,
    String mailingAddress,
    String phoneNumber) {}
