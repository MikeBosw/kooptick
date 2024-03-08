package com.loopathena.scaffold.storage;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.cloud.storage.*;
import com.google.cloud.storage.Storage.SignUrlOption;
import com.google.common.collect.ImmutableMap;
import com.google.common.flogger.FluentLogger;
import com.loopathena.scaffold.auth.google.GcpAuth;
import java.net.URL;
import java.util.concurrent.TimeUnit;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class GoogleCloudStorage {
  private static final FluentLogger logger = forEnclosingClass();

  private final GcpAuth auth;

  @Inject
  GoogleCloudStorage(GcpAuth auth) {
    this.auth = auth;
  }

  /**
   * Creates an authorized URL that anyone can use to upload a file to Google Cloud Storage.
   *
   * <p>Only works when the credentials are defined via the environment variable
   * GOOGLE_APPLICATION_CREDENTIALS, and those credentials are authorized to sign a URL. See the
   * documentation for Storage.signUrl for more details.
   */
  public URL generatePutUrl(String projectId, String bucketName, String objectName)
      throws StorageException {
    Storage storage = getService(projectId);
    logger.atInfo().log("project %s, bucket %s, object %s", projectId, bucketName, objectName);
    return storage.signUrl(
        BlobInfo.newBuilder(bucketName, objectName).build(),
        3,
        TimeUnit.HOURS,
        SignUrlOption.withExtHeaders(ImmutableMap.of("X-Goog-Content-Length-Range", "0,6291456")),
        SignUrlOption.httpMethod(HttpMethod.PUT),
        SignUrlOption.withV4Signature());
  }

  private Storage getService(String projectId) {
    return StorageOptions.newBuilder()
        .setCredentials(auth.credentials())
        .setProjectId(projectId)
        .build()
        .getService();
  }

  /**
   * Creates an authorized URL that anyone can use to download a file from Google Cloud Storage.
   *
   * <p>Only works when the credentials are defined via the environment variable
   * GOOGLE_APPLICATION_CREDENTIALS, and those credentials are authorized to sign a URL. See the
   * documentation for Storage.signUrl for more details.
   */
  public URL generateGetUrl(String projectId, String bucketName, String objectName)
      throws StorageException {
    Storage storage = getService(projectId);
    BlobInfo blobInfo = BlobInfo.newBuilder(BlobId.of(bucketName, objectName)).build();
    logger.atInfo().log("project %s, bucket %s, object %s", projectId, bucketName, objectName);
    return storage.signUrl(blobInfo, 7, TimeUnit.DAYS, SignUrlOption.withV4Signature());
  }
}
