package com.kooptick.jooptick.hostfully;

import static com.google.common.base.Preconditions.checkState;

import com.google.common.collect.ImmutableMap;
import com.google.common.flogger.FluentLogger;
import com.google.gson.JsonElement;
import com.kooptick.jooptick.entity.Pair;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.error.RateLimitException;
import java.io.IOException;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReentrantLock;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

@Singleton
final class HostfullyHttpSimulatedImpl implements HostfullyHttp {
  @FlagInfo(
      name = "fake_http_inject_latency",
      help = "whether to inject latency when using fake HTTP")
  private static final Flag<Boolean> INJECT_LATENCY = Flagz.valueOf(true);

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private final HostfullyHttpImpl realHttp;
  private final Lock recordingByUriLock = new ReentrantLock();
  private final HostfullyHttpRecorder recorder;
  private volatile ImmutableMap<Pair<HostfullyCredentials, String>, JsonElement>
      recordingByAuthUri = null;

  @Inject
  HostfullyHttpSimulatedImpl(Env env, HostfullyHttpImpl realHttp, HostfullyHttpRecorder recorder) {
    checkState(env != Env.PROD, "simulated Hostfully is not available in %s".formatted(env));
    checkState(
        !HostfullyFlagz.HOSTFULLY_RECORDING_DIR.get().isBlank(),
        "must specify flag %s",
        HostfullyFlagz.HOSTFULLY_RECORDING_DIR.name());
    this.realHttp = realHttp;
    this.recorder = recorder;
  }

  private void load() throws IOException {
    if (recordingByAuthUri != null) {
      return;
    }
    try {
      recordingByUriLock.lock();
      if (recordingByAuthUri != null) {
        return;
      }
      this.recordingByAuthUri = recorder.load();
    } finally {
      recordingByUriLock.unlock();
    }
  }

  @Override
  public JsonElement get(String uri, HostfullyCredentials credentials)
      throws RateLimitException, InterruptedException {
    try {
      load();
    } catch (IOException e) {
      throw new RuntimeException("could not load cached requests", e);
    }
    Pair<HostfullyCredentials, String> authUri = new Pair<>(credentials, uri);
    if (!recordingByAuthUri.containsKey(authUri)) {
      if (!HostfullyFlagz.FALL_BACK_TO_REAL_HTTP.get()) {
        throw new IllegalStateException("this URI fetch has not been recorded: %s".formatted(uri));
      }
      return realHttp.get(uri, credentials);
    }
    if (INJECT_LATENCY.get()) {
      try {
        Thread.sleep((long) (Math.random() * 300.0));
      } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
        throw new RuntimeException(e);
      }
    }
    logger.atInfo().log("cached Hostfully HTTP GET: %s", uri);
    return recordingByAuthUri.get(authUri);
  }
}
