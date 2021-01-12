alter table "public"."hostfully_booking_order_revision" drop constraint "hostfully_booking_order_revision_pkey";
alter table "public"."hostfully_booking_order_revision"
    add constraint "hostfully_booking_order_revision_pkey" 
    primary key ( "hostfully_lead_id", "revision" );
