alter table "public"."invoice_email_draft"
  add constraint "invoice_email_draft_invoice_revision_invoice_id_fkey"
  foreign key ("invoice_revision", "invoice_id")
  references "public"."invoice_revision"
  ("revision", "id") on update restrict on delete restrict;
