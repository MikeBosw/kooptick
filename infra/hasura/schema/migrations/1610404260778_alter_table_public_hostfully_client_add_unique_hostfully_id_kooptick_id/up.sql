alter table "public"."hostfully_client" drop constraint "hostfully_client_hostfully_id_key";
alter table "public"."hostfully_client" add constraint "hostfully_client_hostfully_id_kooptick_id_key" unique ("hostfully_id", "kooptick_id");
