alter table "public"."invoice" drop constraint "invoice_client_id_name_key";
alter table "public"."invoice" add constraint "invoice_client_id_name_archived_key" unique ("client_id", "name", "archived");
