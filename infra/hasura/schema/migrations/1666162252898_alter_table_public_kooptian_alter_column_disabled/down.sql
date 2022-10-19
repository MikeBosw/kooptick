alter table "public"."kooptian" rename column "enabled" to "disabled";
alter table "public"."kooptian" alter column "disabled" set default 'false';
