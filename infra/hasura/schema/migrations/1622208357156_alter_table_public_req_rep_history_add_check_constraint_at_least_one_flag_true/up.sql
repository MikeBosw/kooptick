alter table "public"."req_rep_history" add constraint "at_least_one_flag_true" check (is_invoice_email);
