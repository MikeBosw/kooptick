alter table "public"."import_refresh_request" add constraint "must_have_deadline_if_acked" check (deadline IS NOT NULL or when_acknowledged IS NULL);
