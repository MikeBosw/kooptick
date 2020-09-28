package com.kooptick.jooptick.hostfully;

import static com.google.common.base.Preconditions.checkState;
import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.google.common.collect.ImmutableMap;
import com.google.common.collect.ImmutableSet;
import com.google.common.collect.Maps;
import com.google.common.flogger.FluentLogger;
import com.google.gson.JsonElement;
import com.google.gson.JsonNull;
import com.google.gson.JsonParser;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.worthworth.scaffold.common.Env;
import com.worthworth.scaffold.common.error.RateLimitException;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.locks.ReentrantLock;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
final class HostfullyHttpSimulatedImpl implements HostfullyHttp {

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private final Path recordingDir;
  private final HostfullyHttpImpl realHttp;
  private final ReentrantLock recordingByUriLock = new ReentrantLock();
  private volatile ImmutableMap<String, JsonElement> recordingByUri = null;

  @Inject
  HostfullyHttpSimulatedImpl(Env env, HostfullyHttpImpl realHttp) {
    checkState(env != Env.PROD, "simulated Hostfully is not available in %s".formatted(env));
    checkState(
        !HostfullyFlagz.HOSTFULLY_RECORDING_DIR.get().isBlank(),
        "must specify flag %s",
        HostfullyFlagz.HOSTFULLY_RECORDING_DIR.name());
    this.realHttp = realHttp;
    this.recordingDir = Paths.get(HostfullyFlagz.HOSTFULLY_RECORDING_DIR.get());
  }

  private void load() throws IOException {
    if (recordingByUri != null) {
      return;
    }
    try {
      recordingByUriLock.lock();
      if (recordingByUri != null) {
        return;
      }
      logger.atInfo().log("loading recorded Hostfully responses from disk");
      ImmutableSet<String> fileNames =
          ImmutableSet.copyOf(
                  Optional.ofNullable(recordingDir.toFile().listFiles()).orElse(new File[] {}))
              .stream()
              .map(File::getName)
              .filter(s -> s.endsWith(".json"))
              .collect(toImmutableSet());
      Map<String, JsonElement> recordingByUri = Maps.newHashMap();
      for (String fileName : fileNames) {
        var recording = JsonParser.parseString(Files.readString(recordingDir.resolve(fileName)));
        if (recording == JsonNull.INSTANCE) {
          continue;
        }
        recordingByUri.put(
            recording.getAsJsonObject().get("uri").getAsString(),
            recording.getAsJsonObject().get("response"));
      }
      this.recordingByUri = ImmutableMap.copyOf(recordingByUri);
    } finally {
      recordingByUriLock.unlock();
    }
  }

  @Override
  public JsonElement get(String uri, HostfullyCredentials credentials) throws RateLimitException {
    try {
      load();
    } catch (IOException e) {
      throw new RuntimeException("could not load cached requests", e);
    }
    if (!recordingByUri.containsKey(uri)) {
      if (!HostfullyFlagz.FALL_BACK_TO_REAL_HTTP.get()) {
        throw new IllegalStateException("this URI fetch has not been recorded: %s".formatted(uri));
      }
      return realHttp.get(uri, credentials);
    }
    logger.atInfo().log("cached Hostfully HTTP GET: %s", uri);
    return recordingByUri.get(uri);
  }
}
