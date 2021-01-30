alter table "public"."invoice_revision"
    add constraint "invoice_default_booking_valuation_id_fkey"
        foreign key ("default_booking_valuation_id")
            references "public"."booking_valuation"
                ("id") on update restrict on delete restrict;

alter table "public"."invoice_revision"
    add constraint "invoice_default_booking_valuation_revision_default_booking_v"
        foreign key ("default_booking_valuation_revision", "default_booking_valuation_id")
            references "public"."booking_valuation_revision"
                ("revision", "id") on update restrict on delete restrict;

alter table "public"."invoice_revision"
    add constraint "invoice_client_revision_client_id_fkey"
        foreign key ("client_revision", "client_id")
            references "public"."client_revision"
                ("revision", "id") on update restrict on delete restrict;

alter table "public"."invoice_revision"
    add constraint "invoice_revision__invoice_valuation_revision__revision__id__fk"
        foreign key ("invoice_valuation_revision", "invoice_valuation_id")
            references "public"."invoice_valuation_revision"
                ("revision", "id") on update restrict on delete restrict;
