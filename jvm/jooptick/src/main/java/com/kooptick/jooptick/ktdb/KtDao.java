package com.kooptick.jooptick.ktdb;

import com.kooptick.jooptick.entity.BlobUploadDownloadUrl;
import com.kooptick.jooptick.entity.stripe.StripeEventFromDb;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.jdbi.v3.sqlobject.config.RegisterConstructorMapper;
import org.jdbi.v3.sqlobject.statement.SqlQuery;

interface KtDao {
  /** Return all Stripe events whose persistence date >= the one given. */
  @SqlQuery("SELECT blob::text as json, * FROM webhook_stripe WHERE when_persisted >= :begin")
  @RegisterConstructorMapper(StripeEventFromDb.class)
  List<StripeEventFromDb> listStripeEvents(Instant begin);

  /** Return all Stripe events whose event_tracking_number >= the one given. */
  @SqlQuery(
      "SELECT blob::text as json, * FROM webhook_stripe WHERE event_tracking_number >= :begin")
  @RegisterConstructorMapper(StripeEventFromDb.class)
  List<StripeEventFromDb> listStripeEvents(Long begin);

  @SqlQuery("SELECT blob::text as json, * FROM webhook_stripe WHERE id = :id")
  @RegisterConstructorMapper(StripeEventFromDb.class)
  Optional<StripeEventFromDb> getStripeEvent(UUID id);

  @SqlQuery(
      """
SELECT *, test__username_of_kooptian_whose_vendor_data_to_clone as username_of_clonee FROM kooptian
INNER JOIN blob_upload_download_url AS blob ON kooptian.id = blob.kooptian_id
""")
  @RegisterConstructorMapper(value = BlobUploadDownloadUrl.class)
  List<BlobUploadDownloadUrl> listBlobUploadDownloadUrls();
}
