package com.worthworth.scaffold.endpoint;

import com.google.common.flogger.FluentLogger;
import com.google.common.io.ByteStreams;
import com.kooptick.jooptick.entity.pdf.InvoicePdfJsonizable;
import com.kooptick.jooptick.service.pdf.PdfService;
import java.io.InputStream;
import javax.inject.Inject;
import javax.ws.rs.Consumes;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.StreamingOutput;

/**
 * Serves our echo service over HTTP. The REST framework we use, Jersey, scans for any class with a
 * REST annotation. In doing so, Jersey notices this class, instantiates it, and exposes it as an
 * HTTP endpoint.
 */
@Path("pdf")
public final class PdfHttp {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final PdfService pdfService;

  @Inject
  PdfHttp(PdfService pdfService) {
    this.pdfService = pdfService;
  }

  @POST
  @Consumes(MediaType.APPLICATION_JSON)
  @Produces({"application/pdf"})
  public StreamingOutput generate(InvoicePdfJsonizable invoice) {
    logger.atInfo().log("generating PDF: %s", invoice);
    return output -> {
      InputStream result = pdfService.generate(invoice.toCanonical());
      ByteStreams.copy(result, output);
    };
  }
}
