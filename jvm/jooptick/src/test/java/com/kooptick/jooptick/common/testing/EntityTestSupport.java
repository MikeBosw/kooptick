package com.kooptick.jooptick.common.testing;

import com.google.common.collect.ImmutableList;
import com.google.gson.JsonParser;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyAgency;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.hostfully.entity.ImportBlobHostfully;
import com.kooptick.jooptick.integration.entity.ImportRequest;
import com.kooptick.jooptick.integration.entity.ImportRequestId;
import com.kooptick.jooptick.integration.entity.ImportState;
import com.kooptick.jooptick.integration.entity.ImportStatus;
import com.kooptick.jooptick.integration.entity.ImportSuccess;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

public final class EntityTestSupport {
  private static final ImmutableList<String> LIST_OF_FAILURES =
      ImmutableList.of("because I failed this one time");
  public static final Kooptian TEST_HUMAN = new Kooptian(new UUID(0, 0), "nobody");

  public static ImportState createImportState(UUID requestId) {
    return new ImportState(
        new ImportRequestId(requestId),
        0,
        Vendor.HOSTFULLY,
        ImportStatus.IN_PROGRESS,
        LIST_OF_FAILURES,
        ImportSuccess.NON_SUCCESS,
        Optional.of(
            new ImportBlobHostfully(
                Optional.of(
                    new HostfullyAgency(
                        JsonParser.parseString(
                                """
                                {"uid": "anAgencyUid"}
                                """)
                            .getAsJsonObject())),
                Optional.empty())));
  }

  public static ImportRequest createRequest(UUID id) {
    return new ImportRequest(
        new ImportRequestId(id),
        Instant.now(),
        TEST_HUMAN,
        Vendor.HOSTFULLY,
        Optional.of(new HostfullyCredentials("")));
  }
}
