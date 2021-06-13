alter table "public"."kooptian" add constraint "test_flag_must_be_set_if_cloning_vendor_data" check (test OR test__username_of_kooptian_whose_vendor_data_to_clone IS NULL);
