alter table "public"."kooptian" drop constraint "kooptian_username_fkey",
             add constraint "kooptian_test__username_of_kooptian_whose_vendor_data_to_clo"
             foreign key ("test__username_of_kooptian_whose_vendor_data_to_clone")
             references "public"."kooptian"
             ("username") on update restrict on delete restrict;
