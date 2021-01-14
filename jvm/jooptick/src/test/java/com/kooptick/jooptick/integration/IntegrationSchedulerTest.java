package com.kooptick.jooptick.integration;

import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.collect.ImmutableMap.toImmutableMap;
import static com.google.common.truth.Truth.assertThat;
import static com.kooptick.jooptick.integration.IntegrationScheduler.createFailureNotificationKey;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.atLeastOnce;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.google.common.collect.ImmutableSet;
import com.google.common.eventbus.EventBus;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.common.testing.EntityTestSupport;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.integration.ImportRequest;
import com.kooptick.jooptick.entity.integration.ImportRequestState;
import com.kooptick.jooptick.entity.integration.ImportState;
import com.kooptick.jooptick.entity.integration.ImportTask;
import com.kooptick.jooptick.entity.integration.ImportTasklet;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.kooptick.jooptick.notify.admin.AdminNotifier;
import com.kooptick.jooptick.notify.kooptian.KooptianNotifier;
import com.worthworth.scaffold.common.logging.Logging;
import com.worthworth.scaffold.common.time.testing.FakeClock;
import java.time.Duration;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.logging.Level;
import java.util.stream.IntStream;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

class IntegrationSchedulerTest {

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final boolean FAIL_AT_FIRST = true;
  private static final boolean DO_NOT_FAIL = false;
  private static final ImportRequest REQUEST = EntityTestSupport.createRequest(new UUID(0, 0));
  private static final ImportState BLANK_IMPORT_STATE =
      EntityTestSupport.createImportState(new UUID(0, 0));

  private Ktdb ktdb;
  private FakeClock clock;
  private KooptianNotifier kooptianNotifier;
  private AdminNotifier adminNotifier;
  private FakeIntegrationStepper stepper;
  private IntegrationScheduler scheduler;
  private EventBus bus;
  private VendorFetchScheduler vendorScheduler;

  @BeforeAll
  static void beforeAll() {
    Logging.setFormat();
    Logging.setLevel(Level.FINE);
  }

  @BeforeEach
  void setUp() {
    ktdb = Mockito.mock(Ktdb.class);
    clock = new FakeClock();
    kooptianNotifier = Mockito.mock(KooptianNotifier.class);
    adminNotifier = Mockito.mock(AdminNotifier.class);
    bus = Mockito.mock(EventBus.class);
    vendorScheduler = new VendorFetchScheduler(clock, ktdb);
    when(ktdb.getImportsTerminatedBefore(any())).thenReturn(ImmutableList.of());
  }

  private IntegrationScheduler createScheduler(FakeIntegrationStepper stepper) {
    return new IntegrationScheduler(
        ktdb,
        ImmutableSet.of(stepper),
        kooptianNotifier,
        adminNotifier,
        clock,
        bus,
        vendorScheduler);
  }

  @SuppressWarnings("BusyWait")
  @Test
  void start_stop__success() throws InterruptedException {
    when(ktdb.getLiveImports())
        .thenReturn(
            ImmutableList.of(
                new ImportRequestState(
                    REQUEST, BLANK_IMPORT_STATE, false, Optional.empty(), Optional.empty())))
        .thenReturn(ImmutableList.of());
    stepper = new FakeIntegrationStepper(new Phases(3), DO_NOT_FAIL);
    scheduler = createScheduler(stepper);

    scheduler.start();
    while (stepper.preparationCompletions.size() < 15) {
      Thread.sleep(10);
    }
    scheduler.stop();

    assertThat(stepper.failures).isEmpty();
  }

  @SuppressWarnings("BusyWait")
  @Test
  void start_stop__withTemporaryFailures__retrySucceeds() throws InterruptedException {
    when(ktdb.getLiveImports())
        .thenReturn(
            ImmutableList.of(
                new ImportRequestState(
                    EntityTestSupport.createRequest(new UUID(0, 0)),
                    EntityTestSupport.createImportState(new UUID(0, 0)),
                    false,
                    Optional.empty(),
                    Optional.empty())))
        .thenReturn(ImmutableList.of());
    stepper = new FakeIntegrationStepper(new Phases(3), FAIL_AT_FIRST);
    scheduler = createScheduler(stepper);

    scheduler.start();
    while (stepper.preparationCompletions.size() < 15) {
      Thread.sleep(10);
      clock.set(clock.rightNow().plus(Duration.ofSeconds(1)));
    }
    scheduler.stop();

    assertThat(stepper.failures).hasSize(15);
  }

  @SuppressWarnings("BusyWait")
  @Test
  void start_stop__withUnrecoverableFailures__taskFails() throws InterruptedException {
    when(ktdb.getLiveImports())
        .thenReturn(
            ImmutableList.of(
                new ImportRequestState(
                    EntityTestSupport.createRequest(new UUID(0, 0)),
                    EntityTestSupport.createImportState(new UUID(0, 0)),
                    false,
                    Optional.empty(),
                    Optional.empty())))
        .thenReturn(ImmutableList.of());
    stepper = new FakeIntegrationStepper(new Phases(4), FAIL_AT_FIRST);
    scheduler = createScheduler(stepper);

    scheduler.start();
    while (stepper.failures.size() < 20) {
      Thread.sleep(10);
      clock.set(clock.rightNow().plus(Duration.ofSeconds(1)));
    }
    scheduler.stop();

    assertThat(stepper.preparationCompletions).hasSize(15);
    verify(adminNotifier, atLeastOnce()).tell(eq(createFailureNotificationKey(REQUEST)), any());
  }

  private static record Phases(int phases) {}

  private static class FakeIntegrationStepper implements IntegrationStepper {
    private final AtomicInteger phase = new AtomicInteger();
    private final ImmutableMap<Integer, ImmutableList<ImportTasklet>> phases;
    private final ConcurrentLinkedQueue<FakeTasklet> preparations;
    private final ConcurrentLinkedQueue<FakeTasklet> preparationCompletions;
    private final ConcurrentLinkedQueue<FakeTasklet> preparationFailures;
    private final ConcurrentLinkedQueue<Exception> failures;
    private final boolean failAtFirst;

    private FakeIntegrationStepper(Phases phases, boolean failAtFirst) {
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
    private ImportTasklet createTasklet(int phase, int index) {
      return new ImportTasklet(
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
              ImportState s = task.importState();
              return new ImportState(
                  task.request().id(),
                  s.version() + 1,
                  Vendor.HOSTFULLY,
                  task.request().credentialsHostfully().orElseThrow().apiKey(),
                  s.status(),
                  s.history(),
                  s.successness(),
                  s.blobFromHostfully());
            };
          });
    }

    @Override
    public Vendor vendor() {
      return Vendor.HOSTFULLY;
    }

    @Override
    public ImmutableList<ImportTasklet> getNextSteps(ImportTask task) {
      if (phase.get() > 3) {
        return ImmutableList.of();
      }
      return phases.get(phase.getAndIncrement());
    }

    private static record FakeTasklet(int phase, int index, String name) {}
  }
}
