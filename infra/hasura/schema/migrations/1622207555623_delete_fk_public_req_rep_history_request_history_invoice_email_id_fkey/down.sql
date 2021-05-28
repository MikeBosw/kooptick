alter table "public"."req_rep_history" add foreign key ("invoice_email_invoice_id") references "public"."invoice_email"("id") on update restrict on delete restrict;
