alter table "public"."kooptian_event" drop constraint "benign, warning, error, critical";
alter table "public"."kooptian_event" add constraint "benign_warning_error_critical" check (severity >= 0 AND severity <= 3);
