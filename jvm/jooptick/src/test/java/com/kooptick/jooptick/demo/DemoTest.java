package com.kooptick.jooptick.demo;

import static com.google.common.base.Preconditions.checkNotNull;
import static com.google.common.truth.Truth.assertThat;
import static com.kooptick.jooptick.common.testing.TestEntities.TIME_ZONE;

import com.google.gson.Gson;
import com.google.inject.Injector;
import com.kooptick.jooptick.common.testing.TestEntities;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.hostfully.HostfullyImpBlob;
import com.kooptick.jooptick.hostfully.HostfullyDemoBlobProvider;
import com.kooptick.jooptick.hostfully.HostfullyTime;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.kooptick.jooptick.ktdb.KtdbTestSupport;
import com.kooptick.jooptick.modules.Modules;
import com.kooptick.jooptick.test.HostfullySingleImpFromVendorBlob;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.logging.Logging;
import com.loopathena.scaffold.common.time.testing.FakeClock;
import java.io.IOException;
import java.io.InputStream;
import java.time.Instant;
import java.util.UUID;
import java.util.logging.Level;
import org.jdbi.v3.core.Jdbi;
import org.jetbrains.annotations.NotNull;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class DemoTest {
  private static final Kooptian DEMO_KOOPTIAN =
      new Kooptian(new UUID(0, 2), "demo@kooptick.com", "kooptian");

  private HostfullyDemoNuke nuke;
  private HostfullySingleImpFromVendorBlob imp;
  private Jdbi jdbi;
  private HostfullyDemoBlobProvider demo;
  private Gson gson;
  private Instant oldNow;
  private FakeClock clock;

  @BeforeAll
  static void beforeAll() {
    Logging.setFormat();
    Logging.setLevel(Level.FINE);
  }

  @BeforeEach
  void beforeEach() {
    Injector injector = Modules.injector(Env.TEST, App.JOOPTICK_IGNITE);
    Ktdb ktdbAll = injector.getInstance(Ktdb.class);
    clock = injector.getInstance(FakeClock.class);
    imp = injector.getInstance(HostfullySingleImpFromVendorBlob.class);
    demo = injector.getInstance(HostfullyDemoBlobProvider.class);
    nuke = injector.getInstance(HostfullyDemoNuke.class);
    gson = injector.getInstance(Gson.class);
    oldNow = clock.rightNow();
    clock.set(HostfullyTime.parseChrono(TIME_ZONE, "2024-04-18 16:00"));
    clock.freeze();
    jdbi = injector.getInstance(Jdbi.class);
    KtdbTestSupport.insertTestData(jdbi, ktdbAll, clock, DEMO_KOOPTIAN);
  }

  @AfterEach()
  void afterEach() {
    clock.set(oldNow);
    clock.thaw();
    KtdbTestSupport.nukeTestTables(jdbi);
    jdbi.useHandle(
        h ->
            h.createUpdate("DELETE FROM kooptian WHERE id = :id")
                .bind("id", DEMO_KOOPTIAN.id())
                .execute());
  }

  @Test
  public void nuke_erasesRightDataOnly() throws IOException {
    imp.runImpFromVendorBlob(this::readBlob, TestEntities.SOMEBODY.username());
    HostfullyDemoNuke.HostfullyIds nonDemoBefore = nuke.getHostfullyIds(TestEntities.SOMEBODY);
    assertThat(nonDemoBefore.leads()).isNotEmpty();
    assertThat(nonDemoBefore.orders()).isNotEmpty();
    assertThat(nonDemoBefore.properties()).isNotEmpty();
    assertThat(nonDemoBefore.owners()).isNotEmpty();
    HostfullyImpBlob blob = demo.getBlob();
    String json = gson.toJson(blob);
    imp.runImpFromVendorBlob(() -> json, demo.demoUsername());
    HostfullyDemoNuke.HostfullyIds demoBefore = nuke.getHostfullyIds(DEMO_KOOPTIAN);
    assertThat(demoBefore.leads()).isNotEmpty();
    assertThat(demoBefore.orders()).isNotEmpty();
    assertThat(demoBefore.properties()).isNotEmpty();
    assertThat(demoBefore.owners()).isNotEmpty();

    nuke.raze();

    HostfullyDemoNuke.HostfullyIds nonDemoAfter = nuke.getHostfullyIds(TestEntities.SOMEBODY);
    HostfullyDemoNuke.HostfullyIds demoAfter = nuke.getHostfullyIds(DEMO_KOOPTIAN);
    assertThat(nonDemoAfter).isEqualTo(nonDemoBefore);
    assertThat(demoAfter.leads()).isEmpty();
    assertThat(demoAfter.orders()).isEmpty();
    assertThat(demoAfter.properties()).isEmpty();
    assertThat(demoAfter.owners()).isEmpty();
  }

  @NotNull
  private String readBlob() throws IOException {
    try (InputStream stream = this.getClass().getResourceAsStream("blob.json")) {
      checkNotNull(stream, "blob.json resource not found in classpath");
      return new String(stream.readAllBytes());
    }
  }
}
