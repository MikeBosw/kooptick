alter table "public"."invoice_booking" add foreign key ("invoice_id", "starting_at_invoice_revision") references "public"."invoice_revision"("id", "revision") on update restrict on delete restrict;
