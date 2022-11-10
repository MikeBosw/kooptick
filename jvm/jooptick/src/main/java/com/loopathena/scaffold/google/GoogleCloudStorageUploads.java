package com.loopathena.scaffold.google;

import com.google.cloud.storage.*;
import com.google.common.collect.ImmutableMap;
import java.net.URL;
import java.util.concurrent.TimeUnit;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class GoogleCloudStorageUploads {
  @Inject
  GoogleCloudStorageUploads() {}

  /**
   * Creates an authorized URL that anyone can use to upload a file to Google Cloud Storage.
   *
   * <p>Only works when the credentials are defined via the environment variable
   * GOOGLE_APPLICATION_CREDENTIALS, and those credentials are authorized to sign a URL. See the
   * documentation for Storage.signUrl for more details.
   */
  public URL generateUploadUrl(String projectId, String bucketName, String objectName)
      throws StorageException {
    Storage storage = StorageOptions.newBuilder().setProjectId(projectId).build().getService();
    BlobInfo blobInfo = BlobInfo.newBuilder(BlobId.of(bucketName, objectName)).build();
    return storage.signUrl(
        blobInfo,
        7,
        TimeUnit.DAYS,
        Storage.SignUrlOption.httpMethod(HttpMethod.PUT),
        Storage.SignUrlOption.withExtHeaders(
            ImmutableMap.of("Content-Type", "application/octet-stream")),
        Storage.SignUrlOption.withV4Signature());
  }

  /**
   * Creates an authorized URL that anyone can use to download a file from Google Cloud Storage.
   *
   * <p>Only works when the credentials are defined via the environment variable
   * GOOGLE_APPLICATION_CREDENTIALS, and those credentials are authorized to sign a URL. See the
   * documentation for Storage.signUrl for more details.
   */
  public URL generateDownloadUrl(String projectId, String bucketName, String objectName)
      throws StorageException {
    Storage storage = StorageOptions.newBuilder().setProjectId(projectId).build().getService();
    BlobInfo blobInfo = BlobInfo.newBuilder(BlobId.of(bucketName, objectName)).build();
    return storage.signUrl(blobInfo, 7, TimeUnit.DAYS, Storage.SignUrlOption.withV4Signature());
  }
}
