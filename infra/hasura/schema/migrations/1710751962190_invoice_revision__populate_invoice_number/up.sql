UPDATE invoice_revision SET invoice_number = invoice.invoice_number FROM invoice WHERE invoice.id = invoice_revision.id;
