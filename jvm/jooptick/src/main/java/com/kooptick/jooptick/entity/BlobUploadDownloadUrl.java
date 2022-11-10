package com.kooptick.jooptick.entity;

import com.loopathena.scaffold.common.jdbi.PacifiesJdbi;
import io.soabase.recordbuilder.core.RecordBuilder;
import java.time.Instant;
import java.util.UUID;
import org.jdbi.v3.core.mapper.Nested;

@RecordBuilder
public record BlobUploadDownloadUrl(
    UUID entityId,
    @Nested Kooptian kooptian,
    Instant whenCreated,
    Instant whenExpires,
    String uploadUrl,
    String downloadUrl,
    String fileName) {

  @PacifiesJdbi
  public UUID kooptianId() {
    return kooptian.id();
  }
}
