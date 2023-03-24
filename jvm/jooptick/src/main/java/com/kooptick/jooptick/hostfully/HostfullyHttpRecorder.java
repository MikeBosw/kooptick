package com.kooptick.jooptick.hostfully;

import static com.google.common.base.Preconditions.checkState;
import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static java.nio.charset.StandardCharsets.UTF_8;

import com.google.common.base.Charsets;
import com.google.common.collect.ImmutableMap;
import com.google.common.collect.ImmutableSet;
import com.google.common.flogger.FluentLogger;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.google.gson.JsonPrimitive;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.flags.Flags;
import com.loopathena.scaffold.common.logging.Logging;
import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.util.Arrays;
import java.util.Base64;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.SynchronousQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.logging.Level;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
final class HostfullyHttpRecorder {

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final ThreadPoolExecutor executor;
  private final Env env;

  @Inject
  HostfullyHttpRecorder(Env env) {
    this.env = env;
    // recorder threads (up to 32) are created as needed, but killed after 10 seconds of disuse
    this.executor = new ThreadPoolExecutor(0, 32, 10L, TimeUnit.SECONDS, new SynchronousQueue<>());
  }

  private Optional<Path> requestToPath(HostfullyCredentials credentials, String url) {
    if (env != Env.DEV && env != Env.TEST) {
      return Optional.empty();
    }
    var recordingDirAsString = recordingBaseDir();
    if (recordingDirAsString.isEmpty()) {
      return Optional.empty();
    }
    Path dirForApiKey =
        recordingDirAsString
            .get()
            .resolve(
                Base64.getUrlEncoder()
                    .encodeToString(
                        credentials
                            .agencyUuid()
                            .map(UUID::toString)
                            .orElse(credentials.partnerOrApiKey())
                            .getBytes(Charsets.UTF_8)));
    String name = Base64.getUrlEncoder().encodeToString(sha256(url));
    logger.atFine().log("%s => %s/%s.json", url, dirForApiKey.getFileName(), name);
    return Optional.of(dirForApiKey.resolve("%s.json".formatted(name)));
  }

  private Optional<Path> recordingBaseDir() {
    String asString = HostfullyFlagz.HOSTFULLY_RECORDING_DIR.get();
    if (asString.isBlank()) {
      return Optional.empty();
    }
    return Optional.of(Paths.get(asString).toAbsolutePath());
  }

  private Recording pathToRecording(Path path) throws IOException {
    var name =
        path.getFileName().toString().substring(0, path.getFileName().toString().indexOf(".json"));
    var dir = path.getParent().getFileName().toString();
    String apiKey = new String(Base64.getUrlDecoder().decode(dir), StandardCharsets.ISO_8859_1);
    Optional<byte[]> uriHash;
    try {
      uriHash = Optional.of(Base64.getUrlDecoder().decode(name));
    } catch (Exception e) {
      // this would happen if I left a weirdly named file in there, but wouldn't matter
      uriHash = Optional.empty();
    }
    JsonElement content = JsonParser.parseString(Files.readString(path));
    String uri = getRecordingString(content, Keys.URI).orElseThrow();
    // these are just sanity checks
    checkState(getRecordingString(content, Keys.API_KEY).map(apiKey::equals).orElse(true));
    checkState(uriHash.map(hash -> Arrays.equals(hash, sha256(uri))).orElse(true));
    return new Recording(HostfullyCredentials.forTest(apiKey), uri, content);
  }

  private byte[] sha256(String uri) {
    try {
      return MessageDigest.getInstance("SHA-256").digest(uri.getBytes(UTF_8));
    } catch (NoSuchAlgorithmException e) {
      throw new RuntimeException(e);
    }
  }

  ImmutableMap<HostfullyHttpQuery, JsonObject> load() throws IOException {
    checkState(recordingBaseDir().isPresent());
    logger.atInfo().log("loading recorded Hostfully responses from disk");
    recordingBaseDir().get().toFile().mkdirs();
    ImmutableSet<Path> recordingDirs =
        Arrays.stream(
                Optional.ofNullable(recordingBaseDir().get().toFile().listFiles())
                    .orElse(new File[] {}))
            .map(File::toPath)
            .collect(toImmutableSet());
    ImmutableMap.Builder<HostfullyHttpQuery, JsonObject> recordingByUri = ImmutableMap.builder();
    for (Path recordingDir : recordingDirs) {
      ImmutableSet<Path> files =
          ImmutableSet.copyOf(
                  Optional.ofNullable(recordingDir.toFile().listFiles()).orElse(new File[] {}))
              .stream()
              .filter(f -> f.getName().endsWith(".json"))
              .map(File::toPath)
              .collect(toImmutableSet());

      for (Path file : files) {
        Recording recording;
        recording = pathToRecording(file);
        if (recording.content.isJsonNull()) {
          continue;
        }
        recordingByUri.put(
            new HostfullyHttpQuery(recording.credentials, recording.url),
            recording.content.getAsJsonObject());
      }
    }
    return recordingByUri.build();
  }

  private Optional<String> getRecordingString(JsonElement recording, String apiKey) {
    if (!recording.getAsJsonObject().has(apiKey)) {
      return Optional.empty();
    }
    return Optional.of(recording.getAsJsonObject().get(apiKey).getAsString());
  }

  void record(HostfullyCredentials credentials, String url, JsonElement content, Duration elapsed) {
    Optional<Path> path = requestToPath(credentials, url);
    if (path.isEmpty()) {
      return;
    }
    var file = path.get();
    executor.submit(() -> record(credentials, url, content, file, elapsed));
  }

  private void record(
      HostfullyCredentials credentials,
      String url,
      JsonElement content,
      Path file,
      Duration elapsed) {
    try {
      file.getParent().toFile().mkdirs();
      if (!Files.exists(file)) {
        Files.createFile(file);
      }
      var jsonWithUrl = new JsonObject();
      jsonWithUrl.add(Keys.API_KEY, new JsonPrimitive(credentials.uuidOrApiKey()));
      jsonWithUrl.add(Keys.URI, new JsonPrimitive(url));
      jsonWithUrl.add(Keys.RESPONSE, content);
      jsonWithUrl.add(Keys.ELAPSED, new JsonPrimitive(elapsed.toMillis()));
      Files.writeString(file, jsonWithUrl.toString());
    } catch (IOException e) {
      logger.atSevere().withCause(e).log();
    }
  }

  static class Keys {
    static final String API_KEY = "apiKey";
    static final String URI = "uri";
    static final String RESPONSE = "response";
    static final String ELAPSED = "elapsed";

    private Keys() {}
  }

  private record Recording(HostfullyCredentials credentials, String url, JsonElement content) {}

  public static void main(String[] args) throws InterruptedException, IOException {
    Logging.setFormat();
    Logging.setLevel(Level.FINE);
    Flags.initFlagz(args);
    HostfullyHttpRecorder recorder = new HostfullyHttpRecorder(Env.DEV);
    String apiKey = System.getenv("HOSTFULLY_API_KEY");
    recorder.record(
        HostfullyCredentials.forTest(apiKey),
        "/example",
        JsonParser.parseString("{}"),
        Duration.ZERO);
    recorder.executor.shutdown();
    recorder.executor.awaitTermination(1, TimeUnit.SECONDS);
    recorder.load();
  }
}
