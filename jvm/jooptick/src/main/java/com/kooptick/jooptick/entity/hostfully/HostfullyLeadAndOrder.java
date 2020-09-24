package com.kooptick.jooptick.entity.hostfully;

import java.util.Optional;

public record HostfullyLeadAndOrder(HostfullyLead lead, Optional<HostfullyOrder> order) {}
