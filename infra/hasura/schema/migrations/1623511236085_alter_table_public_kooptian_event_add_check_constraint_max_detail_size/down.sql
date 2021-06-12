alter table "public"."kooptian_event" drop constraint "max_detail_size";
alter table "public"."kooptian_event" add constraint "max detail size" check (CHECK (length(detail::text) < 32768));
