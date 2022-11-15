package com.kooptick.jooptick.ignite.alert;

import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.collect.ImmutableListMultimap.toImmutableListMultimap;
import static com.kooptick.jooptick.ignite.email.constants.EmailConstants.*;
import static com.loopathena.scaffold.common.text.Text.toSentenceCase;

import com.google.common.base.Joiner;
import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableListMultimap;
import com.google.common.collect.Ordering;
import com.google.common.collect.Streams;
import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.KooptianOrNot;
import com.kooptick.jooptick.entity.Nobody;
import com.kooptick.jooptick.entity.alert.Event;
import com.kooptick.jooptick.entity.alert.Event.Severity;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.alert.telegram.Telegram;
import com.loopathena.scaffold.common.email.Email;
import com.loopathena.scaffold.common.email.EmailSenderAsync;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.RateLimit;
import com.loopathena.scaffold.common.thread.RateLimits;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.thread.async.PollingRecipe;
import com.loopathena.scaffold.common.thread.async.StateMachine;
import com.loopathena.scaffold.common.time.WallClock;
import io.soabase.recordbuilder.core.RecordBuilder;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.function.BiConsumer;
import java.util.function.Consumer;
import java.util.function.Supplier;
import java.util.stream.Collectors;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.flagz.Flag;
import org.flagz.Flagz;

@Singleton
final class AlertStateMachine implements StateMachine<Event.Ref> {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final Flag<Boolean> enableEmailAlertsInDev = Flagz.valueOf(false);

  private final Env env;
  private final EmailSenderAsync emailSender;
  private final Ktdb ktdb;
  private final WallClock clock;
  private final RateLimit emailLimit;
  private final ScheduledExecutorService emailBatcher;
  private final ScheduledExecutorService telegramBatcher;
  private final BlockingQueue<KooptianKooptianEvent> eventsToEmail = new LinkedBlockingQueue<>();
  private final BlockingQueue<KooptianKooptianEvent> eventsToText = new LinkedBlockingQueue<>();
  private final Gson prettyPrinter;
  private final Telegram telegram;

  @Inject
  AlertStateMachine(
      Shutdown shutdown,
      RateLimits limits,
      Env env,
      Telegram telegram,
      EmailSenderAsync emailSender,
      Ktdb ktdb,
      WallClock clock) {
    emailBatcher = Threads.newSingleThreadScheduledExecutor("alert-email-batcher", shutdown);
    telegramBatcher = Threads.newSingleThreadScheduledExecutor("alert-telegram-batcher", shutdown);
    emailLimit = limits.create(Duration.ofMinutes(4), 2);
    prettyPrinter = new GsonBuilder().setPrettyPrinting().create();
    this.env = env;
    this.telegram = telegram;
    this.emailSender = emailSender;
    this.ktdb = ktdb;
    this.clock = clock;
  }

  @Override
  public void init() {
    // No need to recover from the DB. Let's just keep in-memory state to track which alerts have
    // emails underway. Double-sending an occasional alert isn't a big deal.
    emailBatcher.scheduleWithFixedDelay(this::sendEmailBatch, 15, 15, TimeUnit.SECONDS);
    telegramBatcher.scheduleWithFixedDelay(this::sendTelegramBatch, 15, 15, TimeUnit.SECONDS);
    logger.atInfo().log("completed init");
  }

  @Override
  public void step(Event.Ref ref, Runnable onNeedsFurtherAttention) {
    BiConsumer<Supplier<Event>, Consumer<Event>> doInitiateReport =
        (Supplier<Event> eventSupplier, Consumer<Event> markAsReported) -> {
          Event event = eventSupplier.get();
          if (event.whenReported().isPresent()) {
            logger.atInfo().atMostEvery(15, TimeUnit.MINUTES).log(
                "was given an event to report that was already reported; ignoring: %s", event);
            return;
          }
          KooptianKooptianEvent whatToSend = new KooptianKooptianEvent(ref.kooptian(), event);
          if (event.severity().asInt >= Severity.ERROR.asInt) {
            eventsToEmail.add(whatToSend);
            eventsToText.add(whatToSend);
          } else if (event.worthMentioningEvenIfBenign()) {
            eventsToText.add(whatToSend);
          } else {
            return;
          }
          markAsReported.accept(event);
        };
    switch (ref.kooptian()) {
      case Kooptian kooptian -> ktdb.useWriteLock(kooptian)
          .run(
              dbOfKooptian ->
                  doInitiateReport.accept(
                      () -> dbOfKooptian.getEvent(ref.eventId()),
                      (event) -> dbOfKooptian.upsertEvent(event.withReported(clock.rightNow()))));
      case Nobody ignored -> doInitiateReport.accept(
          () -> ktdb.getSystemEvent(ref.eventId()), ktdb::upsertEvent);
    }
  }

  @Override
  public PollingRecipe<Event.Ref> polling() {
    return recipe(this::pollUnreportedEvents, Duration.ofSeconds(5));
  }

  private void sendTelegramBatch() {
    ImmutableList<KooptianKooptianEvent> events = popAll(eventsToText);
    ImmutableList<SummaryText> summaryTexts = getSummaryTexts(events);
    for (SummaryText text : summaryTexts) {
      try {
        telegram.send(text.toTextFormat());
      } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
        break;
      }
    }
  }

  private ImmutableList<Event.Ref> pollUnreportedEvents() {
    ImmutableList<Event.Ref> events =
        ktdb.getUnreportedAlerts().entries().stream()
            .map(e -> new Event.Ref(e.getKey(), e.getValue().id()))
            .collect(toImmutableList());
    if (events.isEmpty()) {
      logger.atInfo().atMostEvery(5, TimeUnit.MINUTES).log("no unreported events");
    } else {
      logger.atInfo().atMostEvery(1, TimeUnit.MINUTES).log("unreported events: %s", events);
    }
    return events;
  }

  private void sendEmailBatch() {
    if (eventsToEmail.isEmpty()) {
      logger.atInfo().atMostEvery(5, TimeUnit.MINUTES).log("no events to report");
      return;
    }
    if (!emailLimit.tryAcquire()) {
      logger.atInfo().atMostEvery(1, TimeUnit.MINUTES).log(
          "%s new events but too soon to email", eventsToEmail.size());
      return;
    }
    ImmutableList<KooptianKooptianEvent> events = popAll(eventsToEmail);
    Email email = constructEmail(events);
    logger.atInfo().log("sending out email containing %s alert(s)".formatted(events.size()));
    if (env != Env.PROD && !enableEmailAlertsInDev.get()) {
      logger.atInfo().log("in dev mode, not actually sending out this email: %s", email);
    } else {
      emailSender.sendSoon(email);
    }
  }

  private Email constructEmail(ImmutableList<KooptianKooptianEvent> events) {
    String subject =
        groupEventsBySeverity(events).asMap().entrySet().stream()
            .map(
                e ->
                    "Alert: %s %s %s just fucked things up in Production (%s)"
                        .formatted(
                            e.getValue().size(),
                            e.getKey().name().toLowerCase(),
                            e.getValue().size() == 1 ? "issue" : "issues",
                            clock.rightNow().toEpochMilli()))
            .collect(Collectors.joining(", "));
    ImmutableList<SummaryText> summaryTexts = getSummaryTexts(events);
    StringBuilder bodyBuilder = new StringBuilder();
    summaryTexts.forEach(summaryText -> bodyBuilder.append(summaryText.toEmailFormat()));
    String body = bodyBuilder.toString();
    return new Email(
        SERVICE_EMAIL,
        NOBODY_EMAIL,
        ImmutableList.of(HELP_EMAIL),
        ImmutableList.of(),
        ImmutableList.of(),
        subject,
        body,
        Optional.empty());
  }

  private ImmutableList<SummaryText> getSummaryTexts(ImmutableList<KooptianKooptianEvent> events) {
    ImmutableListMultimap<String, KooptianKooptianEvent> eventsByTopic = groupByTopic(events);
    ImmutableListMultimap<Severity, String> topicsBySeverity = groupTopicsBySeverity(eventsByTopic);
    return topicsBySeverity.asMap().entrySet().stream()
        .map(
            entry -> {
              {
                Severity severity = entry.getKey();
                return entry.getValue().stream()
                    .map(
                        topic -> {
                          Collection<KooptianKooptianEvent> eventsWithThisTopic =
                              eventsByTopic.get(topic);
                          KooptianKooptianEvent first =
                              eventsWithThisTopic.stream().findFirst().orElseThrow();
                          ImmutableList<Instant> observations =
                              events.stream()
                                  .map(e -> e.what().whenObserved())
                                  .collect(toImmutableList());
                          String firstObserved =
                              first
                                  .what()
                                  .whenObserved()
                                  .atZone(ZoneId.of("America/New_York"))
                                  .format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss z"));
                          String timeWord = observations.size() == 1 ? "time" : "times";
                          String detailsHeader =
                              observations.size() == 1 ? "Details" : "Details (example)";
                          ImmutableList<Long> timestamps =
                              observations.stream()
                                  .map(Instant::toEpochMilli)
                                  .collect(toImmutableList());
                          ImmutableList<String> affected =
                              eventsWithThisTopic.stream()
                                  .map(
                                      e ->
                                          (switch (e.who()) {
                                            case Kooptian kooptian -> kooptian.username();
                                            case Nobody ignored -> "all Kooptians";
                                          }))
                                  .distinct()
                                  .collect(toImmutableList());
                          String prettyDetailJson =
                              prettyPrinter.toJson(first.what().detail().getAsJsonElement());
                          String severityName = toSentenceCase(severity.name().toLowerCase());
                          int observationCount = observations.size();
                          return SummaryTextBuilder.builder()
                              .exampleOrSoleEvent(first.what())
                              .severityName(severityName)
                              .topic(topic)
                              .affected(affected)
                              .firstObserved(firstObserved)
                              .observationCount(observationCount)
                              .timeWord(timeWord)
                              .timestamps(timestamps)
                              .detailsHeader(detailsHeader)
                              .prettyDetailJson(prettyDetailJson)
                              .build();
                        });
              }
            })
        .reduce(Streams::concat)
        .orElseThrow()
        .collect(toImmutableList());
  }

  private ImmutableListMultimap<Severity, String> groupTopicsBySeverity(
      ImmutableListMultimap<String, KooptianKooptianEvent> eventsByTopic) {
    return eventsByTopic.asMap().entrySet().stream()
        .collect(
            toImmutableListMultimap(
                (entry) ->
                    entry.getValue().stream()
                        .map(e -> e.what().severity().asInt)
                        .max(Ordering.natural().reverse())
                        .flatMap(Severity::fromInt)
                        .orElseThrow(),
                Map.Entry::getKey));
  }

  private ImmutableListMultimap<String, KooptianKooptianEvent> groupByTopic(
      ImmutableList<KooptianKooptianEvent> events) {
    return events.stream().collect(toImmutableListMultimap(e -> e.what().topic(), e -> e));
  }

  private ImmutableListMultimap<Severity, KooptianKooptianEvent> groupEventsBySeverity(
      ImmutableList<KooptianKooptianEvent> events) {
    return events.stream().collect(toImmutableListMultimap(e -> e.what().severity(), e -> e));
  }

  private ImmutableList<KooptianKooptianEvent> popAll(BlockingQueue<KooptianKooptianEvent> toSend) {
    Collection<KooptianKooptianEvent> events = new ArrayList<>();
    toSend.drainTo(events);
    return ImmutableList.copyOf(events);
  }

  private record KooptianKooptianEvent(KooptianOrNot who, Event what) {}

  @RecordBuilder
  public record SummaryText(
      Event exampleOrSoleEvent,
      String topic,
      String firstObserved,
      String timeWord,
      String detailsHeader,
      ImmutableList<Long> timestamps,
      ImmutableList<String> affected,
      String prettyDetailJson,
      String severityName,
      int observationCount) {
    public String toEmailFormat() {
      return """
<div>
  <div>
    <h3>%s:</h2>
  </div>
  <div>
    <h3>Summary</h3>
    <p>Problem: %s</p>
    <p>Affecting: %s</p>
  </div>
  <div>
    <h3>Occurrences</h3>
    <p>Starting at %s, this happened %s %s.</p>
    <p>Unix timestamps:</p>
    <p>%s</p>
  </div>
  <div>
    <h3>%s</h3>
    <br />
    <pre>
%s
</pre>
  </div>
</div>
"""
          .formatted(
              severityName,
              topic,
              affected,
              firstObserved,
              observationCount,
              timeWord,
              Joiner.on(", ").join(timestamps),
              detailsHeader,
              prettyDetailJson);
    }

    public String toTextFormat() {
      String severityPrefix = exampleOrSoleEvent.severity().isBenign() ? "" : severityName;
      String affectingPrefix =
          affected.isEmpty()
              ? ""
              : affected.size() == 1
                  ? affected.get(0)
                  : "%s Kooptians affected".formatted(affected.size());
      String prePrefix = Joiner.on(" ").join(severityPrefix, affectingPrefix);
      String prefix = Joiner.on(" - ").join(prePrefix, topic);
      return """
%s

Starting at %s, this happened %s %s.

Unix timestamps: %s

%s
%s
"""
          .formatted(
              prefix,
              firstObserved,
              observationCount,
              timeWord,
              Joiner.on(",").join(timestamps.subList(0, 3))
                  + (timestamps.size() >= 3 ? "" : ", ..."),
              detailsHeader,
              prettyDetailJson)
          .strip();
    }
  }
}
