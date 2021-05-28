alter table "public"."req_rep_history" add constraint "exactly_one_request_id" check (invoice_email_id IS NOT NULL);
