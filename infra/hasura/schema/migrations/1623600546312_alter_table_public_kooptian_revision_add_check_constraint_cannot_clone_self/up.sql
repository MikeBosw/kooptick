alter table "public"."kooptian_revision" add constraint "cannot_clone_self" check (username <> test__username_of_kooptian_whose_vendor_data_to_clone);
