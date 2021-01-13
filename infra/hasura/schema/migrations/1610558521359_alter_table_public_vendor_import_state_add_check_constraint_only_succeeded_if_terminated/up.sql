alter table "public"."vendor_import_state" add constraint "only_succeeded_if_terminated" check ((most_recent_terminated and most_recent_succeeded) or (not most_recent_succeeded));
