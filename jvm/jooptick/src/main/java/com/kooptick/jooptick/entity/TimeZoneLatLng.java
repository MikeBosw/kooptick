package com.kooptick.jooptick.entity;

import java.time.ZoneId;

public record TimeZoneLatLng(ZoneId value, double lat, double lng) {}
