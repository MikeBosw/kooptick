package com.loopathena.scaffold.common.alert.telegram;

/** Thread-safe encapsulation of a response or incoming update from Telegram. */
public interface TelegramBlob<E> {
  E parse();
}
