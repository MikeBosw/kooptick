alter table "public"."invoice_activity" drop constraint "invoice_activity_invoice_id_activity_id_key";
alter table "public"."invoice_activity" add constraint "invoice_activity_invoice_id_activity_id_realty_id_key" unique ("invoice_id", "activity_id", "realty_id");
