alter table "public"."kooptian_event" drop constraint "benign_warning_error_critical";
alter table "public"."kooptian_event" add constraint "benign, warning, error, critical" check (CHECK (severity >= 0 AND severity <= 3));
