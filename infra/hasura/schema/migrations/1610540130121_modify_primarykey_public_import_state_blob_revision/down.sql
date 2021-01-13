alter table "public"."import_state_blob_revision"
    add constraint "import_state_blob_revision_pkey" 
    primary key ( "import_request_id", "revision" );
