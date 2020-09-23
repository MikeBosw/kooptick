package com.kooptick.jooptick.entity;

public record Client(
    ClientId id,
    String firstName,
    String lastName,
    String email,
    String mailingAddress,
    String phoneNumber) {}
