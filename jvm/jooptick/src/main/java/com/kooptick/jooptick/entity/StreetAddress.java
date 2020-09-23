package com.kooptick.jooptick.entity;

import com.google.gson.JsonObject;

public record StreetAddress(String complete, String concise, JsonObject details) {}
