package com.kooptick.jooptick.demo;

import static com.google.common.base.Preconditions.checkNotNull;

import com.google.gson.Gson;
import com.google.inject.Injector;
import com.kooptick.jooptick.common.testing.TestEntities;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.hostfully.HostfullyImpBlob;
import com.kooptick.jooptick.hostfully.HostfullyDemoBlobProvider;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.kooptick.jooptick.ktdb.KtdbTestSupport;
import com.kooptick.jooptick.modules.Modules;
import com.kooptick.jooptick.test.HostfullySingleImpFromVendorBlob;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.time.testing.FakeClock;
import java.io.IOException;
import java.io.InputStream;
import java.util.UUID;
import org.jdbi.v3.core.Jdbi;
import org.jetbrains.annotations.NotNull;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class DemoTest {
  private static final UUID REQUEST_ID_1 = TestEntities.IMPORT_SPEC_1.id().value();
  private static final Kooptian DEMO_KOOPTIAN =
      new Kooptian(new UUID(0, 2), "demo@kooptick.com", "kooptian");

  private HostfullyDemoNuke nuke;
  private Ktdb ktdbAll;
  private FakeClock clock;
  private Ktdb.DbOfKooptian k1db;
  private HostfullySingleImpFromVendorBlob imp;
  private Jdbi jdbi;
  private HostfullyDemoBlobProvider demo;
  private Gson gson;

  @BeforeEach
  void beforeEach() {
    Injector injector = Modules.injector(Env.TEST, App.JOOPTICK_IGNITE);
    ktdbAll = injector.getInstance(Ktdb.class);
    clock = injector.getInstance(FakeClock.class);
    imp = injector.getInstance(HostfullySingleImpFromVendorBlob.class);
    demo = injector.getInstance(HostfullyDemoBlobProvider.class);
    nuke = injector.getInstance(HostfullyDemoNuke.class);
    gson = injector.getInstance(Gson.class);
    clock.freeze();
    k1db = ktdbAll.of(TestEntities.SOMEBODY);
    jdbi = injector.getInstance(Jdbi.class);
    KtdbTestSupport.insertTestData(jdbi, ktdbAll, clock, DEMO_KOOPTIAN);
  }

  @AfterEach()
  void afterEach() {
    KtdbTestSupport.nukeTestTables(jdbi);
  }

  @Test
  public void nuke_doesNotCrash() throws IOException {
    imp.runImpFromVendorBlob(this::readBlob, TestEntities.SOMEBODY.username());
    HostfullyImpBlob blob = demo.getBlob();
    String json = gson.toJson(blob);
    imp.runImpFromVendorBlob(() -> json, demo.demoUsername());
    nuke.raze();
  }

  @NotNull
  private String readBlob() throws IOException {
    try (InputStream stream = this.getClass().getResourceAsStream("blob.json")) {
      checkNotNull(stream, "blob.json resource not found in classpath");
      return new String(stream.readAllBytes());
    }
  }
}
