package com.kooptick.jooptick.demo;

import com.google.common.collect.ImmutableList;
import java.io.IOException;
import java.util.Arrays;
import java.util.concurrent.atomic.AtomicReference;

final class WordResource {
  private final AtomicReference<ImmutableList<String>> words = new AtomicReference<>();
  private final String resourceName;

  WordResource(String resourceName) {
    this.resourceName = resourceName;
  }

  private ImmutableList<String> words() {
    return words.updateAndGet(
        current -> {
          if (current != null) {
            return current;
          }
          byte[] blob;
          try (var stream = HostfullyBlobAnonymizer.class.getResourceAsStream(resourceName)) {
            if (stream == null) {
              throw new IllegalStateException("words file not found in classpath");
            }
            blob = stream.readAllBytes();
          } catch (IOException e) {
            throw new RuntimeException(e);
          }
          String text = new String(blob);
          String[] lines = text.split("\n");
          return ImmutableList.copyOf(
              Arrays.stream(lines).map(String::strip).filter(s -> !s.isBlank()).iterator());
        });
  }

  String draw(String seed) {
    return words().get(Math.abs(seed.hashCode()) % words().size());
  }
}
