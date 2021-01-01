package com.kooptick.jooptick.service.pdf;

import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.google.common.io.ByteStreams;
import com.google.gson.Gson;
import com.kooptick.jooptick.entity.pdf.InvoicePdf;
import com.kooptick.jooptick.entity.pdf.InvoicePdfJsonizable;
import com.worthworth.scaffold.bootstrap.Modules;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.common.Env;
import java.io.ByteArrayInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Optional;
import javax.inject.Inject;

public final class PdfService {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final HttpClient http;
  private final Gson gson;

  @Inject
  PdfService(HttpClient http, Gson gson) {
    this.http = http;
    this.gson = gson;
  }

  public InputStream generate(InvoicePdf invoice) {
    try {
      String json = gson.toJson(new InvoicePdfJsonizable(invoice));
      HttpResponse<byte[]> response =
          http.send(
              HttpRequest.newBuilder()
                  .uri(URI.create("https://invoice-generator.com"))
                  .POST(HttpRequest.BodyPublishers.ofString(json))
                  .header("Content-Type", "application/json")
                  .build(),
              HttpResponse.BodyHandlers.ofByteArray());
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

  public static void main(String[] args) throws IOException {
    ByteStreams.copy(
        Modules.injector(Env.DEV, App.CLI_TOOL)
            .getInstance(PdfService.class)
            .generate(
                new InvoicePdf(
                    "foo",
                    "bar",
                    "lol",
                    Optional.empty(),
                    ImmutableList.of(new InvoicePdf.LineItem("fun", 1, 25)))),
        new FileOutputStream("/tmp/foo.pdf"));
  }
}
