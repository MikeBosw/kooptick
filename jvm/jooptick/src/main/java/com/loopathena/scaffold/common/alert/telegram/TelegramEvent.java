package com.loopathena.scaffold.common.alert.telegram;

public sealed interface TelegramEvent
    permits TelegramEvents.GotSendResponse, TelegramEvents.GotUpdate {
  String toStringPretty();
}
