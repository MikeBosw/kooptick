CREATE  INDEX "booking_revision__hostfully_lead_fk_cols" on
  "public"."booking_revision" using btree ("hostfully_lead_id", "hostfully_lead_revision");
