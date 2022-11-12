package com.loopathena.scaffold.storage;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.cloud.storage.*;
import com.google.common.collect.ImmutableMap;
import com.google.common.flogger.FluentLogger;
import java.io.IOException;
import java.net.URL;
import java.util.concurrent.TimeUnit;
import javax.inject.Singleton;

@Singleton
public final class GoogleCloudStorage {
  private static final FluentLogger logger = forEnclosingClass();

  /**
   * Creates an authorized URL that anyone can use to upload a file to Google Cloud Storage.
   *
   * <p>Only works when the credentials are defined via the environment variable
   * GOOGLE_APPLICATION_CREDENTIALS, and those credentials are authorized to sign a URL. See the
   * documentation for Storage.signUrl for more details.
   */
  public URL generatePutUrl(String projectId, String bucketName, String objectName)
      throws StorageException {
    GoogleCredentials credentials = requireCredentials();
    Storage storage =
        StorageOptions.newBuilder()
            .setCredentials(credentials)
            .setProjectId(projectId)
            .build()
            .getService();
    logger.atInfo().log("project %s, bucket %s, object %s", projectId, bucketName, objectName);
    return storage.signUrl(
        BlobInfo.newBuilder(bucketName, objectName).build(),
        7,
        TimeUnit.DAYS,
        Storage.SignUrlOption.withExtHeaders(
            ImmutableMap.of("X-Goog-Content-Length-Range", "0,6291456")),
        Storage.SignUrlOption.httpMethod(HttpMethod.PUT),
        Storage.SignUrlOption.withV4Signature());
  }

  private GoogleCredentials requireCredentials() {
    try {
      return getCredentials();
    } catch (IOException e) {
      throw new RuntimeException(e);
    }
  }

  public GoogleCredentials getCredentials() throws IOException {
    return GoogleCredentials.getApplicationDefault();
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
    GoogleCredentials credentials = requireCredentials();
    Storage storage =
        StorageOptions.newBuilder()
            .setCredentials(credentials)
            .setProjectId(projectId)
            .build()
            .getService();
    BlobInfo blobInfo = BlobInfo.newBuilder(BlobId.of(bucketName, objectName)).build();
    logger.atInfo().log("project %s, bucket %s, object %s", projectId, bucketName, objectName);
    return storage.signUrl(blobInfo, 7, TimeUnit.DAYS, Storage.SignUrlOption.withV4Signature());
  }
}
