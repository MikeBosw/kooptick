package com.kooptick.jooptick.ignite.alert;

import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.collect.ImmutableListMultimap.toImmutableListMultimap;
import static com.kooptick.jooptick.ignite.email.constants.EmailConstants.*;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableListMultimap;
import com.google.common.collect.Maps;
import com.google.common.collect.Ordering;
import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.alert.Event;
import com.kooptick.jooptick.entity.alert.Event.Severity;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.email.Email;
import com.loopathena.scaffold.common.email.EmailSenderAsync;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.RateLimit;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.thread.async.PollingRecipe;
import com.loopathena.scaffold.common.thread.async.StateMachine;
import com.loopathena.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Collection;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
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
  private final Map<Event.Ref, AlertStatus> statusByRef;
  private final RateLimit limitByMinute;
  private final ScheduledExecutorService emailBatcher;
  private final ConcurrentLinkedQueue<KooptianKooptianEvent> eventsToReport;
  private final Gson prettyPrinter;

  @Inject
  AlertStateMachine(
      Env env,
      EmailSenderAsync emailSender,
      Ktdb ktdb,
      WallClock clock,
      Shutdown shutdown,
      RateLimit.Factory limits) {
    this.env = env;
    this.emailSender = emailSender;
    this.ktdb = ktdb;
    this.clock = clock;
    statusByRef = Maps.newHashMap();
    limitByMinute = limits.create(Duration.ofMinutes(4), 2);
    emailBatcher = Threads.newSingleThreadScheduledExecutor("alert-email-batcher", shutdown);
    eventsToReport = new ConcurrentLinkedQueue<>();
    prettyPrinter = new GsonBuilder().setPrettyPrinting().create();
  }

  @Override
  public void init() {
    // No need to recover from the DB. Let's just keep in-memory state to track which alerts have
    // emails underway. Double-sending an occasional alert isn't a big deal.
    emailBatcher.scheduleWithFixedDelay(this::sendEmailBatch, 15, 15, TimeUnit.SECONDS);
    logger.atInfo().log("completed init");
  }

  @Override
  public void step(Event.Ref ref, Runnable onNeedsFurtherAttention) {
    ktdb.useWriteLock(ref.kooptian())
        .run(
            db -> {
              Event event = db.getEvent(ref.eventId());
              if (event.whenReported().isPresent()) {
                logger.atInfo().atMostEvery(15, TimeUnit.MINUTES).log(
                    "was given an event to report that was already reported; ignoring: %s", event);
                return;
              }
              if (event.severity().asInt <= Severity.WARNING.asInt) {
                logger.atWarning().atMostEvery(15, TimeUnit.MINUTES).log(
                    "was given a less than severe event to report; ignoring: %s", event);
                return;
              }
              AlertStatus status =
                  statusByRef.computeIfAbsent(ref, r -> AlertStatus.NOTHING_DONE_YET);
              switch (status) {
                case EMAIL_ATTEMPTED:
                  return;
                case NOTHING_DONE_YET:
                  break;
              }
              statusByRef.put(ref, AlertStatus.EMAIL_ATTEMPTED);
              eventsToReport.add(new KooptianKooptianEvent(ref.kooptian(), event));
              // We might drop some alerts if there's a restart or outage right when this email
              // attempt is initiated, but I'm ok with that.
              db.upsertEvent(event.withReported(clock.rightNow()));
            });
  }

  @Override
  public PollingRecipe<Event.Ref> polling() {
    return recipe(this::pollUnreportedEvents, Duration.ofSeconds(5));
  }

  private ImmutableList<Event.Ref> pollUnreportedEvents() {
    ImmutableList<Event.Ref> events =
        ktdb.getUnreportedKooptianAlerts().entries().stream()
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
    if (eventsToReport.isEmpty()) {
      logger.atInfo().atMostEvery(5, TimeUnit.MINUTES).log("no events to report");
      return;
    }
    if (!limitByMinute.tryAcquire()) {
      logger.atInfo().atMostEvery(1, TimeUnit.MINUTES).log(
          "%s events to report but too soon to send another email batch");
      return;
    }
    ImmutableList<KooptianKooptianEvent> events = popAll();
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
    StringBuilder bodyBuilder = new StringBuilder();
    ImmutableListMultimap<String, KooptianKooptianEvent> eventsByTopic = groupByTopic(events);
    ImmutableListMultimap<Severity, String> topicsBySeverity = groupTopicsBySeverity(eventsByTopic);
    for (var entry : topicsBySeverity.asMap().entrySet()) {
      Severity severity = entry.getKey();
      for (String topic : entry.getValue()) {
        Collection<KooptianKooptianEvent> eventsWithThisTopic = eventsByTopic.get(topic);
        KooptianKooptianEvent first = eventsWithThisTopic.stream().findFirst().orElseThrow();
        ImmutableList<Instant> observations =
            events.stream().map(e -> e.what().whenObserved()).collect(toImmutableList());
        String firstObserved =
            first
                .what()
                .whenObserved()
                .atZone(ZoneId.of("America/New_York"))
                .format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss z"));
        String timeWord = observations.size() == 1 ? "time" : "times";
        String detailsHeader = observations.size() == 1 ? "Details" : "Details (example)";
        String timestamps =
            observations.stream()
                .map(Instant::toEpochMilli)
                .map(String::valueOf)
                .collect(Collectors.joining(", "));
        String affected =
            eventsWithThisTopic.stream()
                .map(e -> e.who().username())
                .distinct()
                .collect(Collectors.joining(", "));
        bodyBuilder.append(
            """
<div>
  <div>
    <h3>Severity: %s</h2>
  </div>
  <div>
    <h3>Summary</h3>
    <p>Problem: %s</p>
    <p>Affecting: %s</p>
  </div>
  <div>
    <h3>Occurrences</h3>
    <p>Starting at %s, this happened %s %s.</p>
    <p>Unix timestamps: %s</p>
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
                    severity.name().toLowerCase(),
                    topic,
                    affected,
                    firstObserved,
                    observations.size(),
                    timeWord,
                    timestamps,
                    detailsHeader,
                    prettyPrinter.toJson(first.what().detail().getAsJsonElement())));
      }
    }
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

  private ImmutableList<KooptianKooptianEvent> popAll() {
    ImmutableList.Builder<KooptianKooptianEvent> events = ImmutableList.builder();
    while (true) {
      KooptianKooptianEvent event = eventsToReport.poll();
      if (event == null) {
        break;
      }
      events.add(event);
    }
    return events.build().stream()
        .filter(e -> e.what().severity().asInt >= Severity.ERROR.asInt)
        .collect(toImmutableList());
  }

  private enum AlertStatus {
    NOTHING_DONE_YET,
    EMAIL_ATTEMPTED,
  }

  private record KooptianKooptianEvent(Kooptian who, Event what) {}
}
