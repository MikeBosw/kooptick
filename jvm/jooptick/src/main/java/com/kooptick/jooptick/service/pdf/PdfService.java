package com.kooptick.jooptick.service.pdf;

import com.google.common.collect.Comparators;
import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.kooptick.jooptick.auth.key.KeyUsage;
import com.kooptick.jooptick.entity.pdf.InvoicePdf;
import com.kooptick.jooptick.entity.pdf.InvoicePdfJsonizable;
import com.loopathena.scaffold.auth.key.Keychain;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicReference;
import javax.inject.Inject;

/**
 * Rate-limited proxy for <a href="https://invoice-generator.com">invoice-generator.com</a> API.
 *
 * <p>Responsive to 429 errors from the API. Backs off a little for non-429 errors as well.
 */
public final class PdfService {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final HttpClient http;
  private final Gson gson;
  private final Keychain keychain;
  private final AtomicReference<Duration> backoff = new AtomicReference<>(Duration.ZERO);

  @Inject
  PdfService(HttpClient http, Gson gson, Keychain keychain) {
    this.http = http;
    this.gson = gson;
    this.keychain = keychain;
  }

  public InputStream generate(InvoicePdf invoice) {
    try {
      Thread.sleep(backoff.get().toMillis());
      String json;
      try {
        json = gson.toJson(new InvoicePdfJsonizable(invoice));
      } catch (RuntimeException parseError) {
        logger.atSevere().log("failed to parse invoice to JSON: %s", invoice);
        throw parseError;
      }
      logger.atInfo().log("generating PDF: %s", json);
      HttpResponse<byte[]> response =
          http.send(
              HttpRequest.newBuilder()
                  .uri(URI.create("https://invoice-generator.com"))
                  .POST(HttpRequest.BodyPublishers.ofString(json))
                  .header("Content-Type", "application/json")
                  .header(
                      "Authorization",
                      "Bearer %s".formatted(keychain.getKeyString(KeyUsage.INVOICE_GENERATOR_API)))
                  .build(),
              HttpResponse.BodyHandlers.ofByteArray());
      // deal with backoff logic first
      if (response.statusCode() == 429) {
        Duration newBackoff = backoff.updateAndGet(this::increasedBackoff);
        logger.atWarning().log("got a 429 from PDF service, backoff increased to %s", newBackoff);
      } else if (response.statusCode() != 200) {
        backoff.updateAndGet(d -> Comparators.max(d, Duration.ofSeconds(1)));
      } else {
        Duration oldBackoff = backoff.getAndUpdate(this::reducedBackoff);
        if (oldBackoff.isPositive()) {
          logger.atInfo().log(
              "got a 200 response from PDF service, back-off reduced to %s",
              reducedBackoff(oldBackoff));
        }
      }
      // now the non-backoff error handling
      if (response.statusCode() != 200) {
        logger.atSevere().log(
            "response code %s for attempted generation of invoice %s", response.statusCode(), json);
        throw new RuntimeException(
            "invoice generation generated HTTP response code %s: %s"
                .formatted(response.statusCode(), new String(response.body())));
      }
      return new ByteArrayInputStream(response.body());
    } catch (IOException | InterruptedException e) {
      throw new RuntimeException("could not generate invoice %s".formatted(invoice), e);
    }
  }

  private Duration increasedBackoff(Duration d) {
    // if there's no backoff, set it to one second. if there is already a backoff, double it.
    return Comparators.max(Duration.ofSeconds(1), d.multipliedBy(2));
  }

  private Duration reducedBackoff(Duration d) {
    // reduce to (backoff * 2/3 - 1 second)
    return Comparators.max(Duration.ZERO, d.multipliedBy(2).dividedBy(3).minusSeconds(1));
  }
}
