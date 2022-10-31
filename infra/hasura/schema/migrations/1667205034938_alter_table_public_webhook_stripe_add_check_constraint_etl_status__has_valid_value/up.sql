alter table "public"."webhook_stripe" add constraint "etl_status__has_valid_value" check (etl_status IN ('NOTHING_DONE', 'OK', 'ERROR'));
