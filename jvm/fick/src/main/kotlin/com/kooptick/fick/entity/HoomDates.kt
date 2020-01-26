package com.kooptick.fick.entity

import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

val formatter: DateTimeFormatter = DateTimeFormatter.ISO_INSTANT
        .withLocale(Locale.US)
        .withZone(ZoneId.systemDefault())