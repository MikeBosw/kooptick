CREATE UNIQUE INDEX req_rep_history__only_one_invoice_email_history_per_kooptian
    ON req_rep_history(kooptian_id, is_invoice_email)
    WHERE req_rep_history.is_invoice_email;
