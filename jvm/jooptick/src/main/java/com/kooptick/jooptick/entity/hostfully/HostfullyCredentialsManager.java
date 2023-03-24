package com.kooptick.jooptick.entity.hostfully;

import com.kooptick.jooptick.auth.key.KeyUsage;
import com.loopathena.scaffold.auth.key.Keychain;
import com.loopathena.scaffold.common.text.Text;
import java.util.Optional;
import java.util.UUID;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class HostfullyCredentialsManager {
  private final Keychain keychain;

  @Inject
  HostfullyCredentialsManager(Keychain keychain) {
    this.keychain = keychain;
  }

  public HostfullyCredentials create(String vendorKey) {
    if (!Text.isUuid(vendorKey)) {
      return new HostfullyCredentials(vendorKey);
    } else {
      return new HostfullyCredentials(
          keychain.getKeyString(KeyUsage.HOSTFULLY_PARTNER),
          Optional.of(UUID.fromString(vendorKey)));
    }
  }
}
