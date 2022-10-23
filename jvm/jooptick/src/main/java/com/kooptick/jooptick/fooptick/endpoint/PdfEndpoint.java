package com.kooptick.jooptick.fooptick.endpoint;

import com.google.common.flogger.FluentLogger;
import com.google.common.io.ByteStreams;
import com.google.gson.Gson;
import com.kooptick.jooptick.entity.pdf.InvoicePdf;
import com.kooptick.jooptick.service.pdf.PdfService;
import com.loopathena.scaffold.common.http.server.Endpoint;
import com.loopathena.scaffold.common.http.server.Verb;
import com.loopathena.scaffold.common.http.server.VerbType;
import java.io.InputStream;
import javax.inject.Inject;
import javax.servlet.http.HttpServletResponse;
import javax.ws.rs.Consumes;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.StreamingOutput;
import spark.Request;
import spark.Response;

/** Forwards requests to the PDF generating service. */
@Path("pdf")
public final class PdfEndpoint implements Endpoint {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final PdfService pdfService;
  private final Gson gson;

  @Inject
  PdfEndpoint(PdfService pdfService, Gson gson) {
    logger.atInfo().log("initializing PdfHttp");
    this.pdfService = pdfService;
    this.gson = gson;
  }

  @Override
  public boolean handles(Verb verb, VerbType verbType) {
    return verb == Verb.POST && verbType.hasNoSubPath();
  }

  @POST
  @Consumes(MediaType.APPLICATION_JSON)
  @Produces({"application/pdf"})
  public StreamingOutput generate(InvoicePdf invoice) {
    logger.atInfo().log("generating PDF: %s", invoice);
    return output -> {
      InputStream result = pdfService.generate(invoice);
      ByteStreams.copy(result, output);
    };
  }

  @Override
  public String mimeType() {
    return "application/pdf";
  }

  @Override
  public Object handle(Request request, Response response) throws Exception {
    InvoicePdf invoice = gson.fromJson(request.body(), InvoicePdf.class);
    StreamingOutput output = generate(invoice);
    HttpServletResponse raw = response.raw();
    output.write(raw.getOutputStream());
    return response.raw();
  }
}
