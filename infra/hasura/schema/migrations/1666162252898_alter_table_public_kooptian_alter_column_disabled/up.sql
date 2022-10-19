alter table "public"."kooptian" alter column "disabled" set default 'true';
alter table "public"."kooptian" rename column "disabled" to "enabled";
