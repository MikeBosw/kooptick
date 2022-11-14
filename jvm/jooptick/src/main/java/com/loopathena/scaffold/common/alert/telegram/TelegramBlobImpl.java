package com.loopathena.scaffold.common.alert.telegram;

import com.google.gson.Gson;
import com.loopathena.scaffold.common.json.ImmutableJsonObject;

/** Package-private implementation details of {@link TelegramBlob}. */
interface TelegramBlobImpl<E> extends TelegramBlob<E> {
  Class<E> type();

  Gson gson();

  ImmutableJsonObject blob();

  default E parse() {
    return gson().fromJson(blob().toString(), type());
  }
}
