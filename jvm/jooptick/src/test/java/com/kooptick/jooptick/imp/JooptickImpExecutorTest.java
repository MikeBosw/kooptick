package com.kooptick.jooptick.imp;

import static com.google.common.collect.ImmutableList.of;
import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.collect.ImmutableMap.toImmutableMap;
import static com.google.common.truth.Truth.assertThat;
import static com.kooptick.jooptick.common.testing.TestEntities.HOSTFULLY_API_KEY;
import static com.kooptick.jooptick.common.testing.TestEntities.SOMEBODY;
import static com.kooptick.jooptick.imp.JooptickImpExecutor.createFailureNotificationKey;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.mockito.Mockito.atLeastOnce;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.google.common.collect.ImmutableSet;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.alert.AdminAlertSender;
import com.kooptick.jooptick.common.testing.TestEntities;
import com.kooptick.jooptick.common.testing.TestIds;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.imp.*;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.worthworth.scaffold.common.alert.entity.Alert;
import com.worthworth.scaffold.common.logging.Logging;
import com.worthworth.scaffold.common.time.testing.FakeClock;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.logging.Level;
import java.util.stream.IntStream;
import org.jetbrains.annotations.NotNull;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.mockito.ArgumentCaptor;
import org.mockito.Mockito;

class JooptickImpExecutorTest {

  public static final int MAX_CUMULATIVE_FAILURES = 16;
  static final boolean DID_NOT_SUCCEED = false;
  static final boolean DOES_NOT_NEED_RESURRECTION = false;
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final boolean FAIL_AT_FIRST = true;
  private static final boolean DO_NOT_FAIL = false;
  private static final ImpSpec REQUEST = TestEntities.createRequest(new UUID(0, 0));
  private static final ImpState BLANK_IMPORT_STATE =
      TestEntities.createInProgressImportState(new UUID(0, 0));
  private Ktdb ktdb;
  private FakeClock clock;
  private AdminAlertSender adminAlerter;
  private FakeImpStepper stepper;
  private JooptickImpExecutor scheduler;

  @BeforeAll
  static void beforeAll() {
    Logging.setFormat();
    Logging.setLevel(Level.FINE);
  }

  @BeforeEach
  void setUp() {
    ktdb = Mockito.mock(Ktdb.class);
    Ktdb.DbOfKooptian dbOfKooptian = mock(Ktdb.DbOfKooptian.class);
    clock = new FakeClock();
    adminAlerter = Mockito.mock(AdminAlertSender.class);
    when(ktdb.getImpsTerminatedBefore(any())).thenReturn(ImmutableList.of());
    when(ktdb.of(any(Kooptian.class))).thenReturn(dbOfKooptian);
    doAnswer(
            invocation -> {
              logger.atSevere().log("alert sent");
              return null;
            })
        .when(adminAlerter)
        .send(any());
  }

  @Timeout(3)
  @SuppressWarnings("BusyWait")
  @Test
  void start_stop__success() throws InterruptedException {
    ImpSpecAndState specAndState = new ImpSpecAndState(REQUEST, BLANK_IMPORT_STATE, false);
    ImpAttempt impAttempt = setUpImpAttempt(specAndState);
    stepper = new FakeImpStepper(new Phases(4), DO_NOT_FAIL);
    scheduler = createScheduler(stepper);

    scheduler.start();
    kickOffWork(impAttempt);
    while (stepper.preparationCompletions.size() < 20) {
      Thread.sleep(10);
    }
    scheduler.stop();

    assertThat(stepper.failures).isEmpty();
  }

  @NotNull
  private ImpAttempt setUpImpAttempt(ImpSpecAndState specAndState) {
    Instant now = clock.rightNow();
    when(ktdb.getUnstartedImps())
        .thenReturn(ImmutableList.of(specAndState))
        .thenReturn(ImmutableList.of());
    ImpSpec target = specAndState.request();
    ImpAttempt impAttempt =
        new ImpAttempt(
            new ImpAttempt.Request(
                new ImpAttempt.RequestId(TestIds.IMPORT_REQ_UUID_A),
                SOMEBODY,
                Vendor.HOSTFULLY,
                Optional.of(HOSTFULLY_API_KEY),
                ImpAttempt.Origin.IGNITE),
            new ImpAttempt.State(
                now,
                Optional.of(now),
                Optional.of(now.plus(Duration.ofSeconds(15))),
                Optional.empty(),
                DID_NOT_SUCCEED,
                Optional.empty(),
                DOES_NOT_NEED_RESURRECTION),
            target,
            true,
            of());
    when(ktdb.getImpAttempt(impAttempt.request().requestId())).thenReturn(Optional.of(impAttempt));
    when(ktdb.getFullImpState(specAndState.request()))
        .thenReturn(Optional.of(specAndState.state()));
    return impAttempt;
  }

  private JooptickImpExecutor createScheduler(ImpStepper stepper) {
    return new JooptickImpExecutor(
        ktdb,
        clock,
        adminAlerter,
        new ImpStepperMultiVendor(ImmutableSet.of(stepper)),
        Duration.ofMillis(10),
        Duration.ofMillis(10),
        MAX_CUMULATIVE_FAILURES);
  }

  private void kickOffWork(ImpAttempt impAttempt) {
    Thread work =
        new Thread(
            () ->
                scheduler.runRequest(
                    impAttempt.request().requestId(),
                    impAttempt.state().whenRequested().plus(Duration.ofSeconds(30))));
    work.setDaemon(true);
    work.start();
  }

  @SuppressWarnings("BusyWait")
  @Timeout(value = 3)
  @Test
  void start_stop__withTemporaryFailures__retrySucceeds() throws InterruptedException {
    ImpSpecAndState specAndState =
        new ImpSpecAndState(
            TestEntities.createRequest(new UUID(0, 0)),
            TestEntities.createInProgressImportState(new UUID(0, 0)),
            false);
    ImpAttempt impAttempt = setUpImpAttempt(specAndState);

    stepper = new FakeImpStepper(new Phases(2), FAIL_AT_FIRST);
    scheduler = createScheduler(stepper);

    scheduler.start();
    kickOffWork(impAttempt);
    while (stepper.preparationCompletions.size() < 10) {
      Thread.sleep(10);
      clock.set(clock.rightNow().plus(Duration.ofSeconds(1)));
    }
    scheduler.stop();

    assertThat(stepper.failures).hasSize(10);
    verify(adminAlerter, never()).send(any());
  }

  @SuppressWarnings("BusyWait")
  @Timeout(value = 3)
  @Test
  void start_stop__withUnrecoverableFailures__taskFailsWithAlert() throws InterruptedException {
    ImpSpecAndState specAndState =
        new ImpSpecAndState(
            TestEntities.createRequest(new UUID(0, 0)),
            TestEntities.createInProgressImportState(new UUID(0, 0)),
            false);
    ImpAttempt impAttempt = setUpImpAttempt(specAndState);

    stepper = new FakeImpStepper(new Phases(4), FAIL_AT_FIRST);
    scheduler = createScheduler(stepper);

    @SuppressWarnings("unchecked")
    ArgumentCaptor<Alert<Kooptian>> alertCaptor = ArgumentCaptor.forClass(Alert.class);

    scheduler.start();
    kickOffWork(impAttempt);
    while (stepper.preparationCompletions.size() < 15) {
      Thread.sleep(10);
      clock.set(clock.rightNow().plus(Duration.ofSeconds(1)));
    }
    scheduler.stop();

    assertThat(stepper.preparationCompletions).hasSize(15);
    verify(adminAlerter, atLeastOnce()).send(alertCaptor.capture());
    assertThat(alertCaptor.getValue().key()).isEqualTo(createFailureNotificationKey(REQUEST));
  }

  private record Phases(int phases) {}

  private static class FakeImpStepper implements ImpStepper {
    private final AtomicInteger phase = new AtomicInteger();
    private final ImmutableMap<Integer, ImmutableList<ImpTasklet>> phases;
    private final ConcurrentLinkedQueue<FakeTasklet> preparations;
    private final ConcurrentLinkedQueue<FakeTasklet> preparationCompletions;
    private final ConcurrentLinkedQueue<FakeTasklet> preparationFailures;
    private final ConcurrentLinkedQueue<Exception> failures;
    private final boolean failAtFirst;

    private FakeImpStepper(Phases phases, boolean failAtFirst) {
      this.phases =
          IntStream.range(0, phases.phases)
              .boxed()
              .collect(
                  toImmutableMap(
                      phase -> phase,
                      phase ->
                          IntStream.range(0, 5)
                              .mapToObj(index -> createTasklet(phase, index))
                              .collect(toImmutableList())));
      preparations = new ConcurrentLinkedQueue<>();
      preparationCompletions = new ConcurrentLinkedQueue<>();
      failures = new ConcurrentLinkedQueue<>();
      preparationFailures = new ConcurrentLinkedQueue<>();
      this.failAtFirst = failAtFirst;
    }

    @SuppressWarnings("BusyWait")
    private ImpTasklet createTasklet(int phase, int index) {
      return new ImpTasklet(
          "phase %s, index %s".formatted(phase, index),
          () -> {
            try {
              var name = "task %s.%s preparation".formatted(phase, index);
              FakeTasklet tasklet = new FakeTasklet(phase, index, name);
              preparations.add(tasklet);
              try {
                if (index < 4) {
                  while (preparations.stream()
                      .noneMatch(t -> t.phase == phase && t.index > index)) {
                    Thread.sleep(10);
                  }
                }
                Thread.sleep(100);
                if (failAtFirst
                    && preparationFailures.stream()
                        .noneMatch(t -> t.phase == phase && t.index == index)) {
                  logger.atWarning().log("failing %s", name);
                  preparationFailures.add(tasklet);
                  throw new RuntimeException("intentional failure of %s".formatted(tasklet));
                }
                logger.atInfo().log("ran %s", name);
                preparationCompletions.add(tasklet);
              } catch (InterruptedException e) {
                throw new RuntimeException(e);
              }
            } catch (Exception e) {
              failures.add(e);
              throw e;
            }
            return task -> {
              var event = "running task %s.%s transformation".formatted(phase, index);
              logger.atInfo().log(event);
              ImpState s = task.impState();
              return new ImpState(
                  task.request().id(),
                  s.version() + 1,
                  Vendor.HOSTFULLY,
                  task.request().credentialsHostfully().orElseThrow().apiKey(),
                  s.status(),
                  s.history(),
                  s.successness(),
                  s.blobFromHostfully(),
                  Optional.empty(),
                  Optional.empty(),
                  Instant.EPOCH);
            };
          });
    }

    @Override
    public Vendor vendor() {
      return Vendor.HOSTFULLY;
    }

    @Override
    public ImmutableList<ImpTasklet> getNextSteps(ImpTask task) {
      return phases.getOrDefault(phase.getAndIncrement(), ImmutableList.of());
    }

    private record FakeTasklet(int phase, int index, String name) {}
  }
}
