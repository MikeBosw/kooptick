package com.kooptick.jooptick.ignite.email;

import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.email.InvoiceEmailId;

record InvoiceEmailRef(InvoiceEmailId id, Kooptian kooptian) {}
