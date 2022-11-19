package com.loopathena.scaffold.common.alert.telegram;

import static com.google.common.base.Preconditions.checkState;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.google.inject.Injector;
import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.alert.entity.Alert;
import com.loopathena.scaffold.common.flags.Flags;
import com.loopathena.scaffold.common.flags.Var;
import com.loopathena.scaffold.common.init.Init;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.process.Startup;
import com.loopathena.scaffold.common.thread.Backoff;
import com.loopathena.scaffold.common.thread.RateLimits;
import com.loopathena.scaffold.common.thread.Threads;
import com.pengrad.telegrambot.TelegramBot;
import com.pengrad.telegrambot.UpdatesListener;
import com.pengrad.telegrambot.model.request.ParseMode;
import com.pengrad.telegrambot.request.BaseRequest;
import com.pengrad.telegrambot.request.SendMessage;
import com.pengrad.telegrambot.response.BaseResponse;
import com.pengrad.telegrambot.response.SendResponse;
import java.io.IOException;
import java.time.Duration;
import java.util.Queue;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.Consumer;
import javax.annotation.Nullable;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class Telegram {
  private static final FluentLogger logger = forEnclosingClass();
  private static final Var<String> TOKEN = Flags.env("TELEGRAM_ALERTS_TOKEN").value("");
  private static final Var<Long> CHAT = Flags.env("TELEGRAM_ALERTS_CHAT_ID").value(Long.MIN_VALUE);
  @Nullable private final TelegramBot bot;
  private final Gson gson;
  private final Backoff backoff;
  private final BlockingQueue<TelegramEvent> events = new LinkedBlockingQueue<>();
  private final ExecutorService publisher;
  private final Queue<Consumer<TelegramEvent>> listeners = new ConcurrentLinkedQueue<>();
  private final AtomicBoolean didInit = new AtomicBoolean();

  @Inject
  Telegram(
      Startup startup, Shutdown shutdown, Backoff.Backoffs backoffs, RateLimits limits, Gson gson) {
    startup.addCeremony("telegram alerts bot", this::init);
    publisher = Threads.newSingleThreadExecutor("publish Telegram events", shutdown);
    backoff =
        backoffs.quadratic(
            limits
                .compose(Duration.ofSeconds(10), 2)
                .compose(Duration.ofMinutes(10), 4)
                .compose(Duration.ofHours(1), 25)
                .create(),
            logger);
    bot = (TOKEN.get().isBlank() || CHAT.get() < 0) ? null : createBot();
    this.gson = gson;
  }

  private static TelegramBot createBot() {
    return new TelegramBot.Builder(TOKEN.get()).debug().build();
  }

  public static void main(String[] args) throws IOException {
    Injector injector = Modules.injector(Env.TEST, App.CLI_TOOL);
    Init.init(args);
    Telegram telegram = injector.getInstance(Telegram.class);
    Gson gson = injector.getInstance(Gson.class);
    long chatId = 741468422;
    telegram.init();
    // Send messages
    TelegramBot bot = telegram.bot();
    SendResponse response = bot.execute(new SendMessage(chatId, "Hello!"));
    System.out.printf("response: %s%n", gson.toJson(response));
    System.in.read();
  }

  private void subscribe(Consumer<TelegramEvent> listener) {
    listeners.add(listener);
  }

  private void init() {
    if (!didInit.compareAndSet(false, true)) {
      return;
    }
    if (bot == null) {
      logger.atInfo().log("not enabling Telegram because credentials were not provided");
      return;
    }
    bot()
        .setUpdatesListener(
            updates -> {
              updates.forEach(update -> events.add(new TelegramEvents.GotUpdate(update, gson)));
              return UpdatesListener.CONFIRMED_UPDATES_ALL;
            });
    publisher.submit(this::publishEventsForever);
  }

  private void publishEventsForever() {
    while (!Thread.currentThread().isInterrupted()) {
      TelegramEvent event;
      try {
        event = events.take();
      } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
        break;
      }
      String key = "" + Math.random();
      logger.atInfo().log("incoming Telegram event, log-key=%s: %s", key, event);
      logger.atInfo().log("incoming Telegram event, log-key=%s: \n%s", key, event.toStringPretty());
      listeners.forEach(
          listener -> {
            try {
              listener.accept(event);
            } catch (Exception e) {
              logger.atSevere().withCause(e).log(
                  "listener cannot handle Telegram event, log-key=%s: %s", event, key);
            }
          });
    }
    logger.atInfo().log("exiting because shutdown in progress");
  }

  /** Sends the message. Throws an alert if something goes wrong. */
  public void send(Alert<?> alert) throws InterruptedException {
    send(alert.toString());
  }

  /** Sends the message. Throws an error if something goes wrong. */
  public void send(String message) throws InterruptedException {
    transmit(
        new SendMessage(chat(), message).parseMode(ParseMode.MarkdownV2),
        TelegramEvents.GotSendResponse::new);
  }

  private <T extends BaseRequest<T, R>, R extends BaseResponse> void transmit(
      T request, Transform<R> responseAsEvent) throws InterruptedException {
    try {
      R response =
          backoff
              .ifFailsDoThrow()
              .throwingInterrupt()
              .awaitAndTry(
                  () -> {
                    logger.atInfo().log("before sending %s", request.toString());
                    R result = bot().execute(request);
                    logger.atInfo().log("after sending %s", request.toString());
                    return result;
                  })
              .result()
              .orElseThrow();
      events.put(responseAsEvent.transform(response, gson));
    } catch (RuntimeException e) {
      logger.atSevere().withCause(e).log("Telegram send failed: %s", request);
    }
  }

  private long chat() {
    return CHAT.get();
  }

  private TelegramBot bot() {
    checkState(bot != null, "missing %s and/or %s in env", TOKEN.name(), CHAT.name());
    return bot;
  }

  private interface Command<T extends BaseRequest<T, R>, R extends BaseResponse> {
    R execute(T command);
  }

  private interface Transform<T extends BaseResponse> {
    TelegramEvent transform(T blob, Gson gson);
  }
}
