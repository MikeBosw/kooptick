package com.kooptick.jooptick.scheduler;

import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.scheduler.entity.ImportCredentialsHostfully;
import com.kooptick.jooptick.scheduler.entity.ImportRequest;
import com.kooptick.jooptick.scheduler.entity.ImportRequestId;
import com.kooptick.jooptick.scheduler.entity.ImportRequestState;
import com.kooptick.jooptick.scheduler.entity.ImportState;
import java.time.Instant;
import java.util.Optional;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.core.qualifier.QualifiedType;
import org.jdbi.v3.json.Json;

@Singleton
final class IntegrationSchedulerJdbi {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private final Jdbi jdbi;

  @Inject
  IntegrationSchedulerJdbi(Jdbi jdbi) {
    this.jdbi = jdbi;
  }

  ImmutableList<ImportRequestState> getAllRequestState() {
    record HostfullyRequestDetails(String apiKey) {}
    record Row(
        String userId,
        String username,
        String requestId,
        Instant created,
        HostfullyRequestDetails details,
        Optional<ImportState> state) {}
    return jdbi.withHandle(
            handle ->
                handle
                    .createQuery(
                        """
                    SELECT
                      kooptian_id as user_id,
                      kooptian.username,
                      import_request.id as request_id,
                      import_request.created_ts as created,
                      import_request.blob as details,
                      import_state.blob as state
                    FROM import_request
                    INNER JOIN kooptian on import_request.kooptian_id = kooptian.id
                    LEFT JOIN import_state ON import_request.id = import_state.import_request_id
                    WHERE import_request.vendor = 'hostfully'
                    ORDER BY import_request.created_ts DESC
                    """)
                    .mapTo(QualifiedType.of(Row.class).with(Json.class)))
        .map(
            r ->
                new ImportRequestState(
                    new ImportRequest(
                        new ImportRequestId(r.requestId),
                        r.created,
                        new Kooptian(r.userId, r.username),
                        Vendor.HOSTFULLY,
                        new ImportCredentialsHostfully(r.details.apiKey)),
                    r.state.orElse(new ImportState(new ImportRequestId(r.requestId)))))
        .collect(toImmutableList());
  }

  void updateState(ImportState state) {
    logger.atInfo().log("import state update: %s", state);
    jdbi.useHandle(
        handle ->
            handle
                .createUpdate(
                    """
INSERT INTO import_state VALUES (:request_id, :blob)
  ON CONFLICT (import_request_id) DO UPDATE
    SET blob = :blob
""")
                .bind("request_id", state.requestId().value())
                .bindByType("blob", state, QualifiedType.of(ImportState.class).with(Json.class))
                .execute());
  }
}
