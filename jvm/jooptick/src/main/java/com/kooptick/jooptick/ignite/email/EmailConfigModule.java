package com.kooptick.jooptick.ignite.email;

import com.google.common.annotations.VisibleForTesting;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.kooptick.jooptick.flagz.JooptickFlagz;
import com.worthworth.scaffold.common.Env;
import com.worthworth.scaffold.common.email.EmailConfig;
import java.util.Optional;
import javax.inject.Inject;

public final class EmailConfigModule extends AbstractModule {

  private final Optional<String> password;

  public EmailConfigModule() {
    this.password = Optional.empty();
  }

  @VisibleForTesting
  EmailConfigModule(String password) {
    this.password = Optional.of(password);
  }

  @Provides
  @Inject
  EmailConfig provideEmailConfig(Env env) {
    return new EmailConfig(
        Constants.EMAIL_LOCALHOST,
        Constants.EMAIL_SMTP_HOST,
        Constants.EMAIL_SMTP_PORT,
        Constants.EMAIL_USERNAME,
        password.orElseGet(() -> getPasswordFromEnv(env)));
  }

  private static String getPasswordFromEnv(Env env) {
    String password = System.getenv().get("EMAIL_PASSWORD");
    if (password == null || password.isEmpty()) {
      if (env == Env.PROD && JooptickFlagz.IGNITE.get()) {
        throw new IllegalStateException(
            "email password must be specified in Prod when running in Ignite mode");
      }
      return "";
    }
    return password;
  }
}
