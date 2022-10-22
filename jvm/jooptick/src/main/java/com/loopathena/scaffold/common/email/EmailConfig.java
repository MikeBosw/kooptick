package com.loopathena.scaffold.common.email;

public record EmailConfig(
    String localhost, String smtpServer, int smtpPort, String username, String password) {}
