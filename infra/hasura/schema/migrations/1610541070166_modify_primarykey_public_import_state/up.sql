alter table "public"."import_state"
    add constraint "import_state_pkey" 
    primary key ( "vendor", "vendor_key" );
