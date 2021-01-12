alter table "public"."hostfully_booking_order" drop constraint "hostfully_booking_order_pkey";
alter table "public"."hostfully_booking_order"
    add constraint "hostfully_booking_order_pkey" 
    primary key ( "hostfully_lead_id" );
