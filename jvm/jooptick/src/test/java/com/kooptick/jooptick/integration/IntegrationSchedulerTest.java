package com.kooptick.jooptick.integration;

import static com.google.common.collect.ImmutableList.toImmutableList;
import static org.mockito.Mockito.when;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.google.common.collect.ImmutableSet;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.common.logging.Logging;
import com.kooptick.jooptick.common.testing.EntityTestSupport;
import com.kooptick.jooptick.common.time.testing.FakeClock;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.integration.entity.ImportRequestState;
import com.kooptick.jooptick.integration.entity.ImportState;
import com.kooptick.jooptick.integration.entity.ImportTask;
import com.kooptick.jooptick.integration.entity.ImportTasklet;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.kooptick.jooptick.notify.admin.AdminNotifier;
import com.kooptick.jooptick.notify.kooptian.KooptianNotifier;
import java.util.UUID;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.IntStream;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

class IntegrationSchedulerTest {

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private Ktdb ktdb;
  private FakeClock clock;
  private KooptianNotifier kooptianNotifier;
  private AdminNotifier adminNotifier;
  private IntegrationScheduler scheduler;
  private FakeIntegrationStepper stepper;

  @BeforeAll
  static void beforeAll() {
    Logging.setFormat();
  }

  @BeforeEach
  void setUp() {
    ktdb = Mockito.mock(Ktdb.class);
    clock = new FakeClock();
    kooptianNotifier = Mockito.mock(KooptianNotifier.class);
    adminNotifier = Mockito.mock(AdminNotifier.class);
    stepper = new FakeIntegrationStepper();
    scheduler =
        new IntegrationScheduler(
            ktdb, ImmutableSet.of(stepper), kooptianNotifier, adminNotifier, clock);
  }

  @Test
  void start_stop_success() throws InterruptedException {
    when(ktdb.getLiveImports())
        .thenReturn(
            ImmutableList.of(
                new ImportRequestState(
                    EntityTestSupport.createRequest(new UUID(0, 0)),
                    EntityTestSupport.createImportState(new UUID(0, 0)))))
        .thenReturn(ImmutableList.of());

    scheduler.start();

    while (stepper.preparations.size() < 15) {
      Thread.sleep(10);
    }

    scheduler.stop();
  }

  private static class FakeIntegrationStepper implements IntegrationStepper {

    private static record TaskletEvent(int phase, int position, String name) {}

    private final AtomicInteger phase = new AtomicInteger();
    private final ImmutableMap<Integer, ImmutableList<ImportTasklet>> phases;
    private final ConcurrentLinkedQueue<TaskletEvent> preparations;
    private final ConcurrentLinkedQueue<TaskletEvent> transformations;

    private FakeIntegrationStepper() {
      phases =
          ImmutableMap.of(
              0,
              IntStream.range(0, 5).mapToObj(i -> createTasklet(0, i)).collect(toImmutableList()),
              1,
              IntStream.range(0, 5).mapToObj(i -> createTasklet(1, i)).collect(toImmutableList()),
              2,
              IntStream.range(0, 5).mapToObj(i -> createTasklet(2, i)).collect(toImmutableList()));
      preparations = new ConcurrentLinkedQueue<>();
      transformations = new ConcurrentLinkedQueue<>();
    }

    private ImportTasklet createTasklet(int phase, int position) {
      return new ImportTasklet(
          "phase %s, position %s".formatted(phase, position),
          () -> {
            {
              var event = "running task %s.%s preparation".formatted(phase, position);
              logger.atInfo().log(event);
              preparations.add(new TaskletEvent(phase, position, event));
              try {
                Thread.sleep(1000);
              } catch (InterruptedException interruptedException) {
                Thread.currentThread().interrupt();
              }
            }
            return task -> {
              var event = "running task %s.%s transformation".formatted(phase, position);
              logger.atInfo().log(event);
              transformations.add(new TaskletEvent(phase, position, event));
              ImportState s = task.importState();
              return new ImportState(
                  task.request().id(),
                  s.version() + 1,
                  Vendor.HOSTFULLY,
                  s.status(),
                  s.failures(),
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
  }
}
