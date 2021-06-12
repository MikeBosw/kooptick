alter table "public"."kooptian_event" add constraint "max detail size" check (length(detail::text) < 32768);
