package com.kooptick.fick.entity

import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

val HOOM_TIMESTAMP_FORMAT: DateTimeFormatter = DateTimeFormatter.ISO_INSTANT
        .withLocale(Locale.US)
        .withZone(ZoneId.systemDefault())