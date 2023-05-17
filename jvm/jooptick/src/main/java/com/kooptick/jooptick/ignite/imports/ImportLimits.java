package com.kooptick.jooptick.ignite.imports;

import static com.google.common.base.Preconditions.checkState;

import com.google.common.collect.ImmutableList;
import com.loopathena.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

@Singleton
class ImportLimits {
  /** The max number of Kooptians at a time with vendor keys that work. */
  public long maxActiveImportKeys() {
    return 50;
  }

  /** The max number of non-waitlisted Kooptians who can create invoices (i.e., use Kooptick). */
  public long maxEngagedKooptians() {
    return 10;
  }

  enum Rejection {
    NONE(),
    TOO_MANY_IN_24H("Too many refreshes in the past day."),
    TOO_MANY_IN_60M("Too many refreshes in the past hour.");

    private final String remark;
    private final boolean isPresent;

    Rejection() {
      this.remark = "";
      this.isPresent = false;
    }

    Rejection(String remark) {
      this.remark = remark;
      this.isPresent = true;
    }

    public String remark() {
      checkState(this.isPresent, "no rejection remark because this was a non-rejection");
      return remark;
    }

    public String remarkLog() {
      String remark = remark();
      return remark.substring(0, 1).toLowerCase()
          + (remark.endsWith(".") ? remark.substring(0, remark.length() - 1) : remark).substring(1);
    }

    public boolean isPresent() {
      return isPresent;
    }
  }

  @FlagInfo(
      name = "max_manual_refreshes_24h",
      help = "times a Kooptian can trigger a refresh in 24h")
  private static final Flag<Integer> MAX_MANUAL_REFRESHES_24H = Flagz.valueOf(60);

  @FlagInfo(
      name = "max_manual_refreshes_60m",
      help = "times a Kooptian can trigger a refresh in 60m")
  private static final Flag<Integer> MAX_MANUAL_REFRESHES_60M = Flagz.valueOf(10);

  private final WallClock clock;

  @Inject
  ImportLimits(WallClock clock) {
    this.clock = clock;
  }

  public Rejection canAttempt(ImmutableList<Instant> pastRuns) {
    long past24h = pastRuns.stream().filter(t -> t.isAfter(clock.ago(Duration.ofDays(1)))).count();
    long past60m = pastRuns.stream().filter(t -> t.isAfter(clock.ago(Duration.ofHours(1)))).count();
    if (past24h >= MAX_MANUAL_REFRESHES_24H.get()) {
      return Rejection.TOO_MANY_IN_24H;
    }
    if (past60m >= MAX_MANUAL_REFRESHES_60M.get()) {
      return Rejection.TOO_MANY_IN_60M;
    }
    return Rejection.NONE;
  }
}
