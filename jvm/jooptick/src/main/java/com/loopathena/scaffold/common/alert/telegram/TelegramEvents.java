package com.loopathena.scaffold.common.alert.telegram;

import com.google.gson.Gson;
import com.pengrad.telegrambot.model.Update;
import com.pengrad.telegrambot.response.SendResponse;

public final class TelegramEvents {
  private TelegramEvents() {}

  public static final class GotUpdate extends TelegramEventImpl<Update> implements TelegramEvent {
    GotUpdate(Update event, Gson gson) {
      super(event, gson);
    }
  }

  public static final class GotSendResponse extends TelegramEventImpl<SendResponse>
      implements TelegramEvent {
    GotSendResponse(SendResponse event, Gson gson) {
      super(event, gson);
    }

    @Override
    public String toString() {
      return blob().toString();
    }
  }
}
