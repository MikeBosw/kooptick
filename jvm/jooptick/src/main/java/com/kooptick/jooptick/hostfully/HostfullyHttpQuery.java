package com.kooptick.jooptick.hostfully;

import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;

record HostfullyHttpQuery(HostfullyCredentials credentials, String path) {}
