UPDATE booking_revision SET duration = end_ts - start_ts;
alter table "public"."booking_revision" alter column "duration" set not null;

