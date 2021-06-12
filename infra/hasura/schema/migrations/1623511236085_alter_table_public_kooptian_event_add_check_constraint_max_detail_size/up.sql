alter table "public"."kooptian_event" drop constraint "max detail size";
alter table "public"."kooptian_event" add constraint "max_detail_size" check (length(detail::text) < 32768);
