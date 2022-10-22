package com.loopathena.scaffold.common.email;

import com.loopathena.scaffold.common.process.Shutdown;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Future;
import java.util.concurrent.SynchronousQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class EmailSenderAsync {
  private final ExecutorService executorService;
  private final EmailSender emailSender;

  @Inject
  EmailSenderAsync(EmailSender emailSender, Shutdown shutdown) {
    this.emailSender = emailSender;
    executorService =
        new ThreadPoolExecutor(
            0,
            2,
            60L,
            TimeUnit.SECONDS,
            new SynchronousQueue<>(),
            (r) -> new Thread(r, "email-sender-thread-" + System.currentTimeMillis()));
    shutdown.addCeremony("stop-email-sender-threads", executorService::shutdownNow);
  }

  public Future<?> sendSoon(Email email) {
    return executorService.submit(() -> emailSender.send(email));
  }
}
