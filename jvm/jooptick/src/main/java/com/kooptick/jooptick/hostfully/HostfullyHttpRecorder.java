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
import com.kooptick.jooptick.entity.Pair;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.worthworth.scaffold.common.Env;
import com.worthworth.scaffold.common.flags.Flags;
import com.worthworth.scaffold.common.json.Json;
import com.worthworth.scaffold.common.logging.Logging;
import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Arrays;
import java.util.Base64;
import java.util.Optional;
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

  public static void main(String[] args) throws InterruptedException, IOException {
    Logging.setFormat();
    Logging.setLevel(Level.FINE);
    Flags.initFlagz(args);
    HostfullyHttpRecorder recorder = new HostfullyHttpRecorder(Env.DEV);
    String apiKey = System.getenv("HOSTFULLY_API_KEY");
    recorder.record(new HostfullyCredentials(apiKey), "/example", Json.parseImmutable("{}"));
    recorder.executor.shutdown();
    recorder.executor.awaitTermination(1, TimeUnit.SECONDS);
    recorder.load();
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
                    .encodeToString(credentials.apiKey().getBytes(Charsets.UTF_8)));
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
    String uri = getRecordingString(content, "uri").orElseThrow();
    // these are just sanity checks
    checkState(getRecordingString(content, "apiKey").map(apiKey::equals).orElse(true));
    checkState(uriHash.map(hash -> Arrays.equals(hash, sha256(uri))).orElse(true));
    return new Recording(new HostfullyCredentials(apiKey), uri, content);
  }

  private byte[] sha256(String uri) {
    try {
      return MessageDigest.getInstance("SHA-256").digest(uri.getBytes(UTF_8));
    } catch (NoSuchAlgorithmException e) {
      throw new RuntimeException(e);
    }
  }

  ImmutableMap<Pair<HostfullyCredentials, String>, JsonElement> load() throws IOException {
    checkState(recordingBaseDir().isPresent());
    logger.atInfo().log("loading recorded Hostfully responses from disk");
    ImmutableSet<Path> recordingDirs =
        Arrays.stream(
                Optional.ofNullable(recordingBaseDir().get().toFile().listFiles())
                    .orElse(new File[] {}))
            .map(File::toPath)
            .collect(toImmutableSet());
    ImmutableMap.Builder<Pair<HostfullyCredentials, String>, JsonElement> recordingByUri =
        ImmutableMap.builder();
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
            new Pair<>(recording.credentials, recording.url),
            Json.toImmutable(recording.content.getAsJsonObject().get("response")));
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

  void record(HostfullyCredentials credentials, String url, JsonElement content) {
    Optional<Path> path = requestToPath(credentials, url);
    if (path.isEmpty()) {
      return;
    }
    var file = path.get();
    executor.submit(() -> record(credentials, url, content, file));
  }

  private void record(
      HostfullyCredentials credentials, String url, JsonElement content, Path file) {
    try {
      file.getParent().toFile().mkdirs();
      if (!Files.exists(file)) {
        Files.createFile(file);
      }
      var jsonWithUrl = new JsonObject();
      jsonWithUrl.add("apiKey", new JsonPrimitive(credentials.apiKey()));
      jsonWithUrl.add("uri", new JsonPrimitive(url));
      jsonWithUrl.add("response", content);
      Files.writeString(file, jsonWithUrl.toString());
    } catch (IOException e) {
      logger.atSevere().withCause(e).log();
    }
  }

  private record Recording(HostfullyCredentials credentials, String url, JsonElement content) {}
}
