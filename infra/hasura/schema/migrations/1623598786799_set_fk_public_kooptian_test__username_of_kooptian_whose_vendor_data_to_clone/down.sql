alter table "public"."kooptian" drop constraint "kooptian_test__username_of_kooptian_whose_vendor_data_to_clo",
          add constraint "kooptian_username_fkey"
          foreign key ("username")
          references "public"."kooptian"
          ("username")
          on update restrict
          on delete restrict;
