CREATE  INDEX "booking_revision__hostfully_order_fk_cols" on
  "public"."booking_revision" using btree ("hostfully_order_id", "hostfully_order_revision");
